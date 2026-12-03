package com.portfolio.github;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;
import java.util.Map;

public class GitHubDtos {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record GitHubUserDto(
            String login,
            String name,
            @JsonProperty("avatar_url") String avatarUrl,
            String bio,
            String location,
            String blog,
            @JsonProperty("html_url") String htmlUrl,
            @JsonProperty("twitter_username") String twitterUsername,
            String email,
            @JsonProperty("public_repos") int publicRepos,
            int followers,
            int following
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record GitHubRepoDto(
            long id,
            String name,
            @JsonProperty("full_name") String fullName,
            String description,
            @JsonProperty("html_url") String htmlUrl,
            String homepage,
            String language,
            @JsonProperty("stargazers_count") int stargazersCount,
            @JsonProperty("forks_count") int forksCount,
            @JsonProperty("open_issues_count") int openIssuesCount,
            boolean fork,
            boolean archived,
            @JsonProperty("updated_at") String updatedAt,
            @JsonProperty("pushed_at") String pushedAt,
            List<String> topics,
            int size
    ) {}

    public record EnrichedRepo(
            GitHubRepoDto repo,
            Map<String, Long> languages,
            String readmeSnippet,
            boolean hasReadme
    ) {}

    public record GitHubBundle(
            GitHubUserDto profile,
            List<EnrichedRepo> repos,
            Map<String, Long> aggregatedLanguages,
            boolean usingDemoData,
            String notice
    ) {}
}
