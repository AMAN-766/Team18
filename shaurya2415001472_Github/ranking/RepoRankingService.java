package com.portfolio.services.ranking;

import com.portfolio.github.GitHubDtos.EnrichedRepo;
import com.portfolio.github.GitHubDtos.GitHubRepoDto;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

/**
 * Normalized repository ranking engine.
 *
 * Scoring formula (total 100 points, normalized per user portfolio so extreme outliers cannot dominate):
 *  - Stars (28%): log1p(stars) / maxLogStars across user's repos
 *  - Forks (17%): log1p(forks) / maxLogForks across user's repos
 *  - Recent Activity (22%): time-decay score based on pushedAt/updatedAt (<=30d: 1.0, <=90d: 0.78, <=180d: 0.55, <=365d: 0.35, older: 0.15)
 *  - README Quality (15%): availability & richness of README content (length & headings/sections)
 *  - Description Quality (10%): presence and clarity of repository description + topics
 *  - Language Diversity/Relevance (8%): primary language + multi-language/topic signals, with non-fork bonus and archive penalty
 */
@Service
public class RepoRankingService {

    public record RankedRepo(
            EnrichedRepo enrichedRepo,
            double score,
            String reason
    ) {}

    public List<RankedRepo> rankRepositories(List<EnrichedRepo> repos) {
        if (repos == null || repos.isEmpty()) {
            return Collections.emptyList();
        }

        double maxLogStars = repos.stream()
                .mapToDouble(r -> Math.log1p(Math.max(0, r.repo().stargazersCount())))
                .max().orElse(1.0);
        if (maxLogStars <= 0.0) maxLogStars = 1.0;

        double maxLogForks = repos.stream()
                .mapToDouble(r -> Math.log1p(Math.max(0, r.repo().forksCount())))
                .max().orElse(1.0);
        if (maxLogForks <= 0.0) maxLogForks = 1.0;

        List<RankedRepo> ranked = new ArrayList<>();
        for (EnrichedRepo er : repos) {
            GitHubRepoDto r = er.repo();

            double starNorm = Math.log1p(Math.max(0, r.stargazersCount())) / maxLogStars;
            double forkNorm = Math.log1p(Math.max(0, r.forksCount())) / maxLogForks;
            double recencyNorm = computeRecencyScore(r.pushedAt() != null ? r.pushedAt() : r.updatedAt());
            double readmeNorm = computeReadmeScore(er);
            double descNorm = computeDescriptionScore(r);
            double langNorm = computeLanguageRelevanceScore(er);

            double rawScore =
                    starNorm * 28.0 +
                    forkNorm * 17.0 +
                    recencyNorm * 22.0 +
                    readmeNorm * 15.0 +
                    descNorm * 10.0 +
                    langNorm * 8.0;

            if (r.fork()) {
                rawScore *= 0.72; // prefer original repositories over forks
            }
            if (r.archived()) {
                rawScore *= 0.80;
            }

            double finalScore = Math.round(Math.min(100.0, Math.max(0.0, rawScore)) * 10.0) / 10.0;
            String reason = buildReason(r, er, starNorm, recencyNorm, readmeNorm, langNorm);
            ranked.add(new RankedRepo(er, finalScore, reason));
        }

        ranked.sort(Comparator.comparingDouble(RankedRepo::score).reversed()
                .thenComparing(rr -> rr.enrichedRepo().repo().stargazersCount(), Comparator.reverseOrder()));
        return ranked;
    }

    private double computeRecencyScore(String isoTimestamp) {
        if (isoTimestamp == null || isoTimestamp.isBlank()) {
            return 0.15;
        }
        try {
            Instant updated = Instant.parse(isoTimestamp);
            long days = Math.max(0, ChronoUnit.DAYS.between(updated, Instant.now()));
            if (days <= 30) return 1.0;
            if (days <= 90) return 0.78;
            if (days <= 180) return 0.55;
            if (days <= 365) return 0.35;
            return 0.15;
        } catch (Exception e) {
            return 0.2;
        }
    }

    private double computeReadmeScore(EnrichedRepo er) {
        if (!er.hasReadme() || er.readmeSnippet() == null || er.readmeSnippet().isBlank()) {
            return 0.0;
        }
        String text = er.readmeSnippet();
        double score = 0.45;
        if (text.length() > 300) score += 0.25;
        if (text.length() > 900) score += 0.15;
        if (text.contains("#") || text.contains("##")) score += 0.15;
        return Math.min(1.0, score);
    }

    private double computeDescriptionScore(GitHubRepoDto r) {
        double score = 0.0;
        if (r.description() != null && !r.description().isBlank()) {
            score += r.description().trim().length() >= 25 ? 0.7 : 0.45;
        }
        if (r.topics() != null && !r.topics().isEmpty()) {
            score += 0.3;
        }
        return Math.min(1.0, score);
    }

    private double computeLanguageRelevanceScore(EnrichedRepo er) {
        int langCount = er.languages() != null ? er.languages().size() : 0;
        boolean hasPrimary = er.repo().language() != null && !er.repo().language().isBlank();
        if (langCount >= 3) return 1.0;
        if (langCount == 2) return 0.8;
        if (hasPrimary || langCount == 1) return 0.6;
        return 0.2;
    }

    private String buildReason(GitHubRepoDto r, EnrichedRepo er, double starNorm, double recencyNorm, double readmeNorm, double langNorm) {
        List<String> highlights = new ArrayList<>();
        if (r.stargazersCount() > 0 && starNorm >= 0.5) {
            highlights.add(r.stargazersCount() + " stars");
        }
        if (r.forksCount() > 0) {
            highlights.add(r.forksCount() + " forks");
        }
        if (recencyNorm >= 0.78) {
            highlights.add("recent activity");
        }
        if (readmeNorm >= 0.6) {
            highlights.add("strong README");
        } else if (er.hasReadme()) {
            highlights.add("has README");
        }
        if (langNorm >= 0.8) {
            highlights.add("multi-language stack");
        } else if (r.language() != null && !r.language().isBlank()) {
            highlights.add(r.language());
        }
        if (r.fork()) {
            highlights.add("forked repo");
        }
        if (highlights.isEmpty()) {
            return "Active public repository";
        }
        return String.join(" • ", highlights);
    }
}
