package com.portfolio.services.github;

import com.portfolio.github.GitHubClient;
import com.portfolio.github.GitHubClient.GitHubUnavailableException;
import com.portfolio.github.GitHubDtos.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GitHubService {

    private final GitHubClient gitHubClient;
    private final CacheManager cacheManager;
    private final int readmeFetchLimit;

    public GitHubService(
            GitHubClient gitHubClient,
            CacheManager cacheManager,
            @Value("${app.github.readme-fetch-limit:12}") int readmeFetchLimit
    ) {
        this.gitHubClient = gitHubClient;
        this.cacheManager = cacheManager;
        this.readmeFetchLimit = readmeFetchLimit;
    }

    public void evictUserCaches(String username) {
        String key = username.toLowerCase();
        evictKey("githubProfiles", key);
        evictKey("githubRepos", key);
    }

    private void evictKey(String cacheName, String key) {
        Cache cache = cacheManager.getCache(cacheName);
        if (cache != null) {
            cache.evict(key);
        }
    }

    public GitHubBundle fetchBundle(String username, boolean forceRefresh) {
        String cleanUser = username.trim();
        if (forceRefresh) {
            evictUserCaches(cleanUser);
        }

        if ("demo-dev".equalsIgnoreCase(cleanUser)) {
            return buildDemoBundle(cleanUser, "Demo mode requested ('demo-dev') — displaying clearly labeled sample GitHub data.");
        }

        try {
            GitHubUserDto profile = gitHubClient.fetchUserProfile(cleanUser);
            List<GitHubRepoDto> rawRepos = gitHubClient.fetchAllPublicRepos(cleanUser);

            // Prioritize non-fork repositories with stars/recent activity when fetching extra metadata
            List<GitHubRepoDto> sortedCandidates = rawRepos.stream()
                    .sorted(Comparator
                            .comparing((GitHubRepoDto r) -> r.fork() ? 1 : 0)
                            .thenComparing(GitHubRepoDto::stargazersCount, Comparator.reverseOrder())
                            .thenComparing(r -> Optional.ofNullable(r.pushedAt()).orElse(""), Comparator.reverseOrder()))
                    .toList();

            List<EnrichedRepo> enriched = new ArrayList<>();
            Map<String, Long> aggregatedLanguages = new LinkedHashMap<>();

            for (int i = 0; i < sortedCandidates.size(); i++) {
                GitHubRepoDto repo = sortedCandidates.get(i);
                Map<String, Long> langs = Collections.emptyMap();
                String readme = "";
                boolean hasReadme = false;

                if (i < readmeFetchLimit) {
                    langs = gitHubClient.fetchRepoLanguages(profile.login(), repo.name());
                    Optional<String> readmeOpt = gitHubClient.fetchReadmeRaw(profile.login(), repo.name());
                    if (readmeOpt.isPresent()) {
                        readme = readmeOpt.get();
                        hasReadme = true;
                    }
                } else if (repo.language() != null && !repo.language().isBlank()) {
                    langs = Map.of(repo.language(), 1000L);
                }

                if (langs.isEmpty() && repo.language() != null && !repo.language().isBlank()) {
                    langs = Map.of(repo.language(), 1000L);
                }

                langs.forEach((lang, bytes) -> aggregatedLanguages.merge(lang, bytes, Long::sum));
                enriched.add(new EnrichedRepo(repo, langs, readme, hasReadme));
            }

            Map<String, Long> sortedLanguages = aggregatedLanguages.entrySet().stream()
                    .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                    .collect(Collectors.toMap(
                            Map.Entry::getKey,
                            Map.Entry::getValue,
                            (a, b) -> a,
                            LinkedHashMap::new
                    ));

            return new GitHubBundle(profile, enriched, sortedLanguages, false, null);

        } catch (GitHubUnavailableException ex) {
            return buildDemoBundle(cleanUser,
                    "Demo fallback active: " + ex.getMessage() + " Repository metrics below are labeled demo data.");
        }
    }

    private GitHubBundle buildDemoBundle(String username, String notice) {
        GitHubUserDto profile = new GitHubUserDto(
                username,
                username + " (Demo Profile)",
                "https://avatars.githubusercontent.com/u/9919?v=4",
                "Demo developer profile displayed because live GitHub data was unavailable or demo mode was selected.",
                "Remote",
                "",
                "https://github.com/" + username,
                null,
                null,
                6,
                42,
                15
        );

        String now = Instant.now().minus(3, ChronoUnit.DAYS).toString();
        String older = Instant.now().minus(40, ChronoUnit.DAYS).toString();

        List<EnrichedRepo> repos = List.of(
                demoRepo(101, username, "cloud-task-orchestrator",
                        "Distributed task scheduler and workflow engine built with Spring Boot and Redis queues.",
                        "Java", 84, 19, now, List.of("java", "spring-boot", "distributed-systems"),
                        "# Cloud Task Orchestrator\n\nHigh-throughput job scheduler with retry policies, dead-letter queues, and Prometheus metrics."),
                demoRepo(102, username, "react-canvas-studio",
                        "Interactive node-based diagramming and UI prototyping workspace in React and TypeScript.",
                        "TypeScript", 63, 12, now, List.of("react", "typescript", "canvas"),
                        "# React Canvas Studio\n\nZero-dependency vector canvas with snap-to-grid, undo/redo history, and SVG export."),
                demoRepo(103, username, "pulse-metrics-cli",
                        "Lightweight terminal dashboard for monitoring REST latency, memory usage, and container health.",
                        "Go", 47, 8, older, List.of("cli", "observability", "go"),
                        "# Pulse Metrics CLI\n\nReal-time terminal telemetry with configurable alert thresholds."),
                demoRepo(104, username, "documind-indexer",
                        "Fast local full-text search and markdown documentation indexer with TF-IDF ranking.",
                        "Python", 39, 7, now, List.of("python", "search", "markdown"),
                        "# DocuMind Indexer\n\nOffline semantic-free document indexer supporting incremental updates."),
                demoRepo(105, username, "api-rate-shield",
                        "Token-bucket and sliding-window rate limiter middleware for high-concurrency microservices.",
                        "Java", 28, 5, older, List.of("rate-limiter", "middleware", "java"),
                        "# API Rate Shield\n\nConfigurable per-tenant throttling filter with burst support."),
                demoRepo(106, username, "tailwind-kit-starter",
                        "Accessible UI component primitives styled with Tailwind CSS and keyboard navigation support.",
                        "JavaScript", 22, 4, older, List.of("tailwindcss", "ui-components", "accessibility"),
                        "# Tailwind Kit Starter\n\nClean accessible form controls, modals, and data tables.")
        );

        Map<String, Long> langs = new LinkedHashMap<>();
        langs.put("Java", 145000L);
        langs.put("TypeScript", 98000L);
        langs.put("Python", 64000L);
        langs.put("Go", 52000L);
        langs.put("JavaScript", 41000L);

        return new GitHubBundle(profile, repos, langs, true, notice);
    }

    private EnrichedRepo demoRepo(
            long id,
            String owner,
            String name,
            String description,
            String language,
            int stars,
            int forks,
            String pushedAt,
            List<String> topics,
            String readme
    ) {
        GitHubRepoDto dto = new GitHubRepoDto(
                id,
                name,
                owner + "/" + name,
                "[DEMO] " + description,
                "https://github.com/" + owner + "/" + name,
                "",
                language,
                stars,
                forks,
                2,
                false,
                false,
                pushedAt,
                pushedAt,
                topics,
                1200
        );
        return new EnrichedRepo(dto, Map.of(language, 50000L), readme, true);
    }
}
