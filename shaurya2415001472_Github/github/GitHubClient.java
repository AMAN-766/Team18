package com.portfolio.github;

import com.portfolio.config.ApiException;
import com.portfolio.github.GitHubDtos.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.*;

@Component
public class GitHubClient {

    private static final Logger log = LoggerFactory.getLogger(GitHubClient.class);

    private final RestClient restClient;
    private final int maxRepos;

    public GitHubClient(
            RestClient.Builder builder,
            @Value("${app.github.api-base:https://api.github.com}") String apiBase,
            @Value("${app.github.token:}") String token,
            @Value("${app.github.max-repos:100}") int maxRepos
    ) {
        this.maxRepos = maxRepos;
        RestClient.Builder configured = builder
                .baseUrl(apiBase)
                .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .defaultHeader(HttpHeaders.USER_AGENT, "GitHubPortfolioGenerator/1.0");
        if (token != null && !token.isBlank()) {
            configured.defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token.trim());
        }
        this.restClient = configured.build();
    }

    @Cacheable(value = "githubProfiles", key = "#username.toLowerCase()")
    public GitHubUserDto fetchUserProfile(String username) {
        try {
            return restClient.get()
                    .uri("/users/{username}", username)
                    .retrieve()
                    .body(GitHubUserDto.class);
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ApiException(HttpStatus.NOT_FOUND, "GITHUB_USER_NOT_FOUND",
                    "GitHub user '" + username + "' was not found.");
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode().value() == 403 || ex.getStatusCode().value() == 429) {
                throw new GitHubUnavailableException("GitHub API rate limit exceeded (" + ex.getStatusCode().value() + ").", ex);
            }
            throw new GitHubUnavailableException("GitHub API returned " + ex.getStatusCode(), ex);
        } catch (RestClientException ex) {
            throw new GitHubUnavailableException("Network failure reaching GitHub API: " + ex.getMessage(), ex);
        }
    }

    @Cacheable(value = "githubRepos", key = "#username.toLowerCase()")
    public List<GitHubRepoDto> fetchAllPublicRepos(String username) {
        List<GitHubRepoDto> all = new ArrayList<>();
        int page = 1;
        int perPage = 100;
        try {
            while (all.size() < maxRepos) {
                int currentPage = page;
                List<GitHubRepoDto> batch = restClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/users/{username}/repos")
                                .queryParam("sort", "updated")
                                .queryParam("per_page", perPage)
                                .queryParam("page", currentPage)
                                .build(username))
                        .retrieve()
                        .body(new ParameterizedTypeReference<>() {});
                if (batch == null || batch.isEmpty()) {
                    break;
                }
                all.addAll(batch);
                if (batch.size() < perPage) {
                    break;
                }
                page++;
            }
            return all;
        } catch (HttpClientErrorException.NotFound ex) {
            return Collections.emptyList();
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode().value() == 403 || ex.getStatusCode().value() == 429) {
                throw new GitHubUnavailableException("GitHub API rate limit exceeded while listing repositories.", ex);
            }
            throw new GitHubUnavailableException("Failed to fetch repositories: " + ex.getStatusCode(), ex);
        } catch (RestClientException ex) {
            throw new GitHubUnavailableException("Network error while fetching repositories.", ex);
        }
    }

    @Cacheable(value = "githubLanguages", key = "#owner.toLowerCase() + '/' + #repo.toLowerCase()")
    public Map<String, Long> fetchRepoLanguages(String owner, String repo) {
        try {
            Map<String, Long> result = restClient.get()
                    .uri("/repos/{owner}/{repo}/languages", owner, repo)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            return result != null ? result : Collections.emptyMap();
        } catch (Exception ex) {
            log.debug("Could not fetch languages for {}/{}: {}", owner, repo, ex.getMessage());
            return Collections.emptyMap();
        }
    }

    @Cacheable(value = "githubReadmes", key = "#owner.toLowerCase() + '/' + #repo.toLowerCase()")
    public Optional<String> fetchReadmeRaw(String owner, String repo) {
        try {
            String raw = restClient.get()
                    .uri("/repos/{owner}/{repo}/readme", owner, repo)
                    .header(HttpHeaders.ACCEPT, "application/vnd.github.raw+json")
                    .retrieve()
                    .body(String.class);
            if (raw == null || raw.isBlank()) {
                return Optional.empty();
            }
            return Optional.of(raw.length() > 2500 ? raw.substring(0, 2500) : raw);
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    public static class GitHubUnavailableException extends RuntimeException {
        public GitHubUnavailableException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
