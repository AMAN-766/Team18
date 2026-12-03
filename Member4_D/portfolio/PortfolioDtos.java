package com.portfolio.services.portfolio;

import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public class PortfolioDtos {

    public record GenerateRequest(
            @NotBlank(message = "GitHub username is required")
            String username,
            String template,
            String jobId
    ) {}

    public record UserProfileDto(
            String id,
            String githubUsername,
            String displayName,
            String avatarUrl,
            String bio,
            String location,
            String githubUrl,
            int publicRepos,
            int followers,
            int following,
            List<String> editedFields
    ) {}

    public record ProjectDto(
            String id,
            String repoName,
            String title,
            String description,
            String repositoryUrl,
            String homepageUrl,
            String language,
            List<String> topics,
            int stars,
            int forks,
            double rankingScore,
            String rankingReason,
            boolean featured,
            boolean visible,
            int position,
            boolean customProject,
            boolean manuallyEdited,
            List<String> editedFields
    ) {}

    public record ContactDto(
            String email,
            String website,
            String linkedin,
            String twitter
    ) {}

    public record PortfolioResponse(
            String portfolioId,
            String slug,
            String status,
            String template,
            boolean published,
            String publicUrl,
            String resumeUrl,
            String headline,
            String aboutText,
            List<String> skills,
            Map<String, Long> languages,
            ContactDto contact,
            UserProfileDto user,
            List<ProjectDto> projects,
            boolean usingDemoData,
            String demoNotice,
            Instant lastSyncedAt,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record UpdatePortfolioRequest(
            String template,
            String headline,
            String aboutText,
            List<String> skills,
            ContactDto contact,
            UpdateUserDto user,
            List<UpdateProjectDto> projects,
            NewCustomProjectDto addProject,
            String resetField
    ) {}

    public record UpdateUserDto(
            String displayName,
            String bio,
            String location
    ) {}

    public record UpdateProjectDto(
            String id,
            String title,
            String description,
            String repositoryUrl,
            String homepageUrl,
            String language,
            Boolean featured,
            Boolean visible,
            Integer position
    ) {}

    public record NewCustomProjectDto(
            @NotBlank String title,
            String description,
            String repositoryUrl,
            String homepageUrl,
            String language,
            Boolean featured
    ) {}
}
