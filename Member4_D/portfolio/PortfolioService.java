package com.portfolio.services.portfolio;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.config.ApiException;
import com.portfolio.github.GitHubDtos.*;
import com.portfolio.models.*;
import com.portfolio.pdf.ResumePdfService;
import com.portfolio.repositories.*;
import com.portfolio.services.ai.CopyEnhancerService;
import com.portfolio.services.github.GitHubService;
import com.portfolio.services.portfolio.PortfolioDtos.*;
import com.portfolio.services.ranking.RepoRankingService;
import com.portfolio.services.ranking.RepoRankingService.RankedRepo;
import com.portfolio.templates.TemplateRegistry;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PortfolioService {

    private static final int TOTAL_STAGES = 7;

    private final UserRepository userRepository;
    private final GitHubSnapshotRepository snapshotRepository;
    private final PortfolioRepository portfolioRepository;
    private final ProjectRepository projectRepository;
    private final GitHubService gitHubService;
    private final RepoRankingService rankingService;
    private final CopyEnhancerService copyEnhancerService;
    private final TemplateRegistry templateRegistry;
    private final ResumePdfService resumePdfService;
    private final JobProgressService jobProgressService;
    private final ObjectMapper objectMapper;

    public PortfolioService(
            UserRepository userRepository,
            GitHubSnapshotRepository snapshotRepository,
            PortfolioRepository portfolioRepository,
            ProjectRepository projectRepository,
            GitHubService gitHubService,
            RepoRankingService rankingService,
            CopyEnhancerService copyEnhancerService,
            TemplateRegistry templateRegistry,
            ResumePdfService resumePdfService,
            JobProgressService jobProgressService,
            ObjectMapper objectMapper
    ) {
        this.userRepository = userRepository;
        this.snapshotRepository = snapshotRepository;
        this.portfolioRepository = portfolioRepository;
        this.projectRepository = projectRepository;
        this.gitHubService = gitHubService;
        this.rankingService = rankingService;
        this.copyEnhancerService = copyEnhancerService;
        this.templateRegistry = templateRegistry;
        this.resumePdfService = resumePdfService;
        this.jobProgressService = jobProgressService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public PortfolioResponse generatePortfolio(GenerateRequest request) {
        String username = request.username().trim();
        String template = templateRegistry.normalizeTemplateId(request.template());
        String jobId = (request.jobId() != null && !request.jobId().isBlank())
                ? request.jobId().trim()
                : UUID.randomUUID().toString();

        try {
            jobProgressService.emit(jobId, 1, TOTAL_STAGES, "Connecting to GitHub",
                    "Looking up public profile for @" + username + "...", "running", null, null);

            jobProgressService.emit(jobId, 2, TOTAL_STAGES, "Fetching repositories",
                    "Retrieving public repositories, languages, and READMEs...", "running", null, null);
            GitHubBundle bundle = gitHubService.fetchBundle(username, false);
            GitHubUserDto ghUser = bundle.profile();

            jobProgressService.emit(jobId, 3, TOTAL_STAGES, "Analyzing projects",
                    "Inspecting repository metadata across " + bundle.repos().size() + " repositories...", "running", null, null);

            UserEntity user = userRepository.findByGithubUsernameIgnoreCase(ghUser.login())
                    .orElseGet(UserEntity::new);
            user.setGithubUsername(ghUser.login());
            user.setDisplayName(nonBlank(ghUser.name(), ghUser.login()));
            user.setAvatarUrl(ghUser.avatarUrl());
            user.setBio(ghUser.bio());
            user.setLocation(ghUser.location());
            user.setGithubUrl(nonBlank(ghUser.htmlUrl(), "https://github.com/" + ghUser.login()));
            user.setPublicRepos(ghUser.publicRepos());
            user.setFollowers(ghUser.followers());
            user.setFollowing(ghUser.following());
            user = userRepository.save(user);

            saveSnapshot(user.getId(), bundle);

            jobProgressService.emit(jobId, 4, TOTAL_STAGES, "Ranking repositories",
                    "Scoring repositories by stars, forks, recency, README quality, and stack...", "running", null, null);
            List<RankedRepo> rankedRepos = rankingService.rankRepositories(bundle.repos());

            jobProgressService.emit(jobId, 5, TOTAL_STAGES, "Generating portfolio",
                    "Building developer portfolio layout and enhanced descriptions...", "running", null, null);

            List<String> skills = extractSkills(bundle);
            PortfolioEntity portfolio = new PortfolioEntity();
            portfolio.setUserId(user.getId());
            portfolio.setSlug(generateUniqueSlug(ghUser.login()));
            portfolio.setTemplate(template);
            portfolio.setPublished(false);
            portfolio.setHeadline(buildHeadline(ghUser, skills));
            portfolio.setAboutText(copyEnhancerService.generateProfileSummary(ghUser, skills, bundle.repos().size()));
            portfolio.setSkillsJson(toJson(skills));
            portfolio.setContactEmail(ghUser.email());
            portfolio.setContactWebsite(ghUser.blog());
            if (ghUser.twitterUsername() != null && !ghUser.twitterUsername().isBlank()) {
                portfolio.setContactTwitter("https://x.com/" + ghUser.twitterUsername().trim());
            }
            portfolio.setUsingDemoData(bundle.usingDemoData());
            portfolio.setDemoNotice(bundle.notice());
            portfolio = portfolioRepository.save(portfolio);

            List<ProjectEntity> savedProjects = new ArrayList<>();
            for (int i = 0; i < rankedRepos.size(); i++) {
                RankedRepo rr = rankedRepos.get(i);
                GitHubRepoDto repo = rr.enrichedRepo().repo();
                ProjectEntity project = new ProjectEntity();
                project.setPortfolioId(portfolio.getId());
                project.setRepoName(repo.name());
                project.setTitle(repo.name());
                project.setDescription(copyEnhancerService.enhanceRepoDescription(rr.enrichedRepo()));
                project.setRepositoryUrl(repo.htmlUrl());
                project.setHomepageUrl(repo.homepage());
                project.setLanguage(repo.language());
                project.setTopicsJson(toJson(repo.topics() != null ? repo.topics() : List.of()));
                project.setStars(repo.stargazersCount());
                project.setForks(repo.forksCount());
                project.setRankingScore(rr.score());
                project.setRankingReason(rr.reason());
                project.setFeatured(i < 6);
                project.setVisible(true);
                project.setPosition(i);
                project.setCustomProject(false);
                project.setManuallyEdited(false);
                project.setUpdatedAtRemote(nonBlank(repo.pushedAt(), repo.updatedAt()));
                savedProjects.add(projectRepository.save(project));
            }

            jobProgressService.emit(jobId, 6, TOTAL_STAGES, "Preparing résumé",
                    "Indexing selected featured projects for PDF résumé export...", "running",
                    portfolio.getId(), portfolio.getSlug());

            PortfolioResponse response = toResponse(portfolio, user, savedProjects, bundle.aggregatedLanguages(), Instant.now());

            jobProgressService.emit(jobId, 7, TOTAL_STAGES, "Completed",
                    "Portfolio generated successfully.", "completed",
                    portfolio.getId(), portfolio.getSlug());
            jobProgressService.emit(portfolio.getId(), 7, TOTAL_STAGES, "Completed",
                    "Portfolio generated successfully.", "completed",
                    portfolio.getId(), portfolio.getSlug());

            return response;
        } catch (ApiException ex) {
            jobProgressService.emit(jobId, 1, TOTAL_STAGES, "Failed", ex.getMessage(), "failed", null, null);
            throw ex;
        } catch (Exception ex) {
            jobProgressService.emit(jobId, 1, TOTAL_STAGES, "Failed", ex.getMessage(), "failed", null, null);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "GENERATION_FAILED",
                    "Failed to generate portfolio: " + ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public PortfolioResponse getPortfolio(String id) {
        PortfolioEntity portfolio = findPortfolioOrThrow(id);
        UserEntity user = findUserOrThrow(portfolio.getUserId());
        List<ProjectEntity> projects = projectRepository.findByPortfolioIdOrderByPositionAsc(portfolio.getId());
        GitHubSnapshotEntity snapshot = snapshotRepository.findTopByUserIdOrderByFetchedAtDesc(user.getId()).orElse(null);
        return toResponse(portfolio, user, projects, parseLanguageMap(snapshot),
                snapshot != null ? snapshot.getFetchedAt() : portfolio.getUpdatedAt());
    }

    @Transactional(readOnly = true)
    public List<PortfolioResponse> listRecentPortfolios() {
        return portfolioRepository.findAll().stream()
                .sorted(Comparator.comparing(PortfolioEntity::getUpdatedAt).reversed())
                .limit(12)
                .map(p -> {
                    UserEntity u = userRepository.findById(p.getUserId()).orElse(null);
                    if (u == null) return null;
                    List<ProjectEntity> projects = projectRepository.findByPortfolioIdOrderByPositionAsc(p.getId());
                    return toResponse(p, u, projects, Map.of(), p.getUpdatedAt());
                })
                .filter(Objects::nonNull)
                .toList();
    }

    @Transactional
    public PortfolioResponse updatePortfolio(String id, UpdatePortfolioRequest req) {
        PortfolioEntity portfolio = findPortfolioOrThrow(id);
        UserEntity user = findUserOrThrow(portfolio.getUserId());

        if (req.template() != null && !req.template().isBlank()) {
            portfolio.setTemplate(templateRegistry.normalizeTemplateId(req.template()));
            portfolio.markFieldEdited("template");
        }
        if (req.headline() != null) {
            portfolio.setHeadline(req.headline().trim());
            portfolio.markFieldEdited("headline");
        }
        if (req.aboutText() != null) {
            portfolio.setAboutText(req.aboutText().trim());
            portfolio.markFieldEdited("aboutText");
        }
        if (req.skills() != null) {
            List<String> cleanedSkills = req.skills().stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(s -> !s.isBlank())
                    .distinct()
                    .toList();
            portfolio.setSkillsJson(toJson(cleanedSkills));
            portfolio.markFieldEdited("skills");
        }
        if (req.contact() != null) {
            if (req.contact().email() != null) {
                portfolio.setContactEmail(req.contact().email().trim());
                portfolio.markFieldEdited("contactEmail");
            }
            if (req.contact().website() != null) {
                portfolio.setContactWebsite(req.contact().website().trim());
                portfolio.markFieldEdited("contactWebsite");
            }
            if (req.contact().linkedin() != null) {
                portfolio.setContactLinkedin(req.contact().linkedin().trim());
                portfolio.markFieldEdited("contactLinkedin");
            }
            if (req.contact().twitter() != null) {
                portfolio.setContactTwitter(req.contact().twitter().trim());
                portfolio.markFieldEdited("contactTwitter");
            }
        }

        if (req.user() != null) {
            if (req.user().displayName() != null) {
                user.setDisplayName(req.user().displayName().trim());
                user.markFieldEdited("displayName");
            }
            if (req.user().bio() != null) {
                user.setBio(req.user().bio().trim());
                user.markFieldEdited("bio");
            }
            if (req.user().location() != null) {
                user.setLocation(req.user().location().trim());
                user.markFieldEdited("location");
            }
            userRepository.save(user);
        }

        List<ProjectEntity> existingProjects = projectRepository.findByPortfolioIdOrderByPositionAsc(portfolio.getId());
        Map<String, ProjectEntity> byId = existingProjects.stream()
                .collect(Collectors.toMap(ProjectEntity::getId, p -> p));

        if (req.projects() != null) {
            for (UpdateProjectDto upd : req.projects()) {
                if (upd.id() == null) continue;
                ProjectEntity p = byId.get(upd.id());
                if (p == null) continue;

                if (upd.title() != null && !Objects.equals(upd.title().trim(), p.getTitle())) {
                    p.setTitle(upd.title().trim());
                    p.markFieldEdited("title");
                }
                if (upd.description() != null && !Objects.equals(upd.description().trim(), p.getDescription())) {
                    p.setDescription(upd.description().trim());
                    p.markFieldEdited("description");
                }
                if (upd.repositoryUrl() != null && !Objects.equals(upd.repositoryUrl().trim(), p.getRepositoryUrl())) {
                    p.setRepositoryUrl(upd.repositoryUrl().trim());
                    p.markFieldEdited("repositoryUrl");
                }
                if (upd.homepageUrl() != null && !Objects.equals(upd.homepageUrl().trim(), p.getHomepageUrl())) {
                    p.setHomepageUrl(upd.homepageUrl().trim());
                    p.markFieldEdited("homepageUrl");
                }
                if (upd.language() != null && !Objects.equals(upd.language().trim(), p.getLanguage())) {
                    p.setLanguage(upd.language().trim());
                    p.markFieldEdited("language");
                }
                if (upd.featured() != null && upd.featured() != p.isFeatured()) {
                    p.setFeatured(upd.featured());
                    p.markFieldEdited("featured");
                }
                if (upd.visible() != null && upd.visible() != p.isVisible()) {
                    p.setVisible(upd.visible());
                    p.markFieldEdited("visible");
                }
                if (upd.position() != null && upd.position() != p.getPosition()) {
                    p.setPosition(upd.position());
                    p.markFieldEdited("position");
                }
                projectRepository.save(p);
            }
        }

        if (req.addProject() != null) {
            NewCustomProjectDto np = req.addProject();
            int nextPos = existingProjects.stream().mapToInt(ProjectEntity::getPosition).max().orElse(-1) + 1;
            ProjectEntity custom = new ProjectEntity();
            custom.setPortfolioId(portfolio.getId());
            custom.setRepoName("custom-" + UUID.randomUUID().toString().substring(0, 8));
            custom.setTitle(np.title().trim());
            custom.setDescription(nonBlank(np.description(), "Custom portfolio project."));
            custom.setRepositoryUrl(np.repositoryUrl() != null ? np.repositoryUrl().trim() : "");
            custom.setHomepageUrl(np.homepageUrl() != null ? np.homepageUrl().trim() : "");
            custom.setLanguage(nonBlank(np.language(), "Custom"));
            custom.setTopicsJson("[]");
            custom.setStars(0);
            custom.setForks(0);
            custom.setRankingScore(100.0);
            custom.setRankingReason("Custom project added by creator");
            custom.setFeatured(np.featured() == null || np.featured());
            custom.setVisible(true);
            custom.setPosition(nextPos);
            custom.setCustomProject(true);
            custom.setManuallyEdited(true);
            custom.setEditedFields("title,description,repositoryUrl,language,featured,visible,position");
            projectRepository.save(custom);
        }

        portfolioRepository.save(portfolio);
        List<ProjectEntity> updatedProjects = projectRepository.findByPortfolioIdOrderByPositionAsc(portfolio.getId());
        GitHubSnapshotEntity snapshot = snapshotRepository.findTopByUserIdOrderByFetchedAtDesc(user.getId()).orElse(null);
        return toResponse(portfolio, user, updatedProjects, parseLanguageMap(snapshot),
                snapshot != null ? snapshot.getFetchedAt() : portfolio.getUpdatedAt());
    }

    @Transactional
    public PortfolioResponse resyncPortfolio(String id) {
        PortfolioEntity portfolio = findPortfolioOrThrow(id);
        UserEntity user = findUserOrThrow(portfolio.getUserId());

        GitHubBundle bundle = gitHubService.fetchBundle(user.getGithubUsername(), true);
        GitHubUserDto ghUser = bundle.profile();

        // Field-level edit preservation for UserEntity
        Set<String> userEdited = user.getEditedFieldSet();
        if (!userEdited.contains("displayName")) {
            user.setDisplayName(nonBlank(ghUser.name(), ghUser.login()));
        }
        if (!userEdited.contains("bio")) {
            user.setBio(ghUser.bio());
        }
        if (!userEdited.contains("location")) {
            user.setLocation(ghUser.location());
        }
        user.setAvatarUrl(ghUser.avatarUrl());
        user.setGithubUrl(nonBlank(ghUser.htmlUrl(), user.getGithubUrl()));
        user.setPublicRepos(ghUser.publicRepos());
        user.setFollowers(ghUser.followers());
        user.setFollowing(ghUser.following());
        userRepository.save(user);

        GitHubSnapshotEntity snapshot = saveSnapshot(user.getId(), bundle);

        // Field-level edit preservation for PortfolioEntity
        Set<String> portfolioEdited = portfolio.getEditedFieldSet();
        List<String> freshSkills = extractSkills(bundle);
        if (!portfolioEdited.contains("skills")) {
            portfolio.setSkillsJson(toJson(freshSkills));
        }
        if (!portfolioEdited.contains("aboutText")) {
            portfolio.setAboutText(copyEnhancerService.generateProfileSummary(ghUser, freshSkills, bundle.repos().size()));
        }
        if (!portfolioEdited.contains("headline")) {
            portfolio.setHeadline(buildHeadline(ghUser, freshSkills));
        }
        portfolio.setUsingDemoData(bundle.usingDemoData());
        portfolio.setDemoNotice(bundle.notice());

        // Field-level edit preservation for ProjectEntity
        List<RankedRepo> ranked = rankingService.rankRepositories(bundle.repos());
        List<ProjectEntity> existing = projectRepository.findByPortfolioIdOrderByPositionAsc(portfolio.getId());
        Map<String, ProjectEntity> existingByRepo = new HashMap<>();
        int maxPos = -1;
        for (ProjectEntity p : existing) {
            if (!p.isCustomProject() && p.getRepoName() != null) {
                existingByRepo.put(p.getRepoName().toLowerCase(), p);
            }
            maxPos = Math.max(maxPos, p.getPosition());
        }

        for (int i = 0; i < ranked.size(); i++) {
            RankedRepo rr = ranked.get(i);
            GitHubRepoDto repo = rr.enrichedRepo().repo();
            ProjectEntity current = existingByRepo.get(repo.name().toLowerCase());

            if (current != null) {
                Set<String> edited = current.getEditedFieldSet();
                // Always refresh live GitHub stats & ranking metadata
                current.setStars(repo.stargazersCount());
                current.setForks(repo.forksCount());
                current.setRankingScore(rr.score());
                current.setRankingReason(rr.reason());
                current.setTopicsJson(toJson(repo.topics() != null ? repo.topics() : List.of()));
                current.setUpdatedAtRemote(nonBlank(repo.pushedAt(), repo.updatedAt()));

                // Only overwrite descriptive/layout fields if NOT manually edited
                if (!edited.contains("title")) {
                    current.setTitle(repo.name());
                }
                if (!edited.contains("description")) {
                    current.setDescription(copyEnhancerService.enhanceRepoDescription(rr.enrichedRepo()));
                }
                if (!edited.contains("language")) {
                    current.setLanguage(repo.language());
                }
                if (!edited.contains("homepageUrl")) {
                    current.setHomepageUrl(repo.homepage());
                }
                if (!edited.contains("repositoryUrl")) {
                    current.setRepositoryUrl(repo.htmlUrl());
                }
                projectRepository.save(current);
            } else {
                maxPos++;
                ProjectEntity added = new ProjectEntity();
                added.setPortfolioId(portfolio.getId());
                added.setRepoName(repo.name());
                added.setTitle(repo.name());
                added.setDescription(copyEnhancerService.enhanceRepoDescription(rr.enrichedRepo()));
                added.setRepositoryUrl(repo.htmlUrl());
                added.setHomepageUrl(repo.homepage());
                added.setLanguage(repo.language());
                added.setTopicsJson(toJson(repo.topics() != null ? repo.topics() : List.of()));
                added.setStars(repo.stargazersCount());
                added.setForks(repo.forksCount());
                added.setRankingScore(rr.score());
                added.setRankingReason(rr.reason());
                added.setFeatured(false);
                added.setVisible(true);
                added.setPosition(maxPos);
                added.setCustomProject(false);
                added.setManuallyEdited(false);
                added.setUpdatedAtRemote(nonBlank(repo.pushedAt(), repo.updatedAt()));
                projectRepository.save(added);
            }
        }

        portfolio.setUpdatedAt(Instant.now());
        portfolioRepository.save(portfolio);

        List<ProjectEntity> finalProjects = projectRepository.findByPortfolioIdOrderByPositionAsc(portfolio.getId());
        return toResponse(portfolio, user, finalProjects, bundle.aggregatedLanguages(), snapshot.getFetchedAt());
    }

    @Transactional
    public PortfolioResponse setPublished(String id, boolean published) {
        PortfolioEntity portfolio = findPortfolioOrThrow(id);
        portfolio.setPublished(published);
        portfolioRepository.save(portfolio);
        return getPortfolio(id);
    }

    @Transactional(readOnly = true)
    public PortfolioResponse getPublicPortfolioBySlug(String slug) {
        PortfolioEntity portfolio = portfolioRepository.findBySlugIgnoreCase(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PORTFOLIO_NOT_FOUND",
                        "No portfolio exists at /u/" + slug));
        if (!portfolio.isPublished()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "PORTFOLIO_PRIVATE",
                    "Portfolio /u/" + slug + " is currently private (not published).");
        }
        return getPortfolio(portfolio.getId());
    }

    @Transactional(readOnly = true)
    public byte[] generateResumePdfBySlug(String slug) {
        PortfolioEntity portfolio = portfolioRepository.findBySlugIgnoreCase(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PORTFOLIO_NOT_FOUND",
                        "No portfolio found for slug '" + slug + "'."));
        return generatePdfForPortfolio(portfolio);
    }

    @Transactional(readOnly = true)
    public byte[] generateResumePdfById(String id) {
        PortfolioEntity portfolio = findPortfolioOrThrow(id);
        return generatePdfForPortfolio(portfolio);
    }

    private byte[] generatePdfForPortfolio(PortfolioEntity portfolio) {
        UserEntity user = findUserOrThrow(portfolio.getUserId());
        List<ProjectEntity> allProjects = projectRepository.findByPortfolioIdOrderByPositionAsc(portfolio.getId());
        List<ProjectEntity> visibleProjects = allProjects.stream()
                .filter(ProjectEntity::isVisible)
                .toList();

        List<ProjectEntity> selected = visibleProjects.stream()
                .filter(ProjectEntity::isFeatured)
                .limit(6)
                .collect(Collectors.toCollection(ArrayList::new));

        if (selected.size() < 6) {
            for (ProjectEntity p : visibleProjects) {
                if (!p.isFeatured() && selected.size() < 6) {
                    selected.add(p);
                }
            }
        }

        List<String> skills = fromJsonList(portfolio.getSkillsJson());
        try {
            return resumePdfService.generateResumePdf(user, portfolio, skills, selected);
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "PDF_GENERATION_FAILED",
                    "Could not generate résumé PDF: " + ex.getMessage());
        }
    }

    private GitHubSnapshotEntity saveSnapshot(String userId, GitHubBundle bundle) {
        GitHubSnapshotEntity snapshot = new GitHubSnapshotEntity();
        snapshot.setUserId(userId);
        snapshot.setFetchedAt(Instant.now());
        snapshot.setRepositoryData(toJson(bundle.repos()));
        snapshot.setLanguageData(toJson(bundle.aggregatedLanguages()));
        return snapshotRepository.save(snapshot);
    }

    private String generateUniqueSlug(String username) {
        String base = username.toLowerCase()
                .replaceAll("[^a-z0-9-]+", "-")
                .replaceAll("^-+|-+$", "");
        if (base.isBlank()) {
            base = "developer";
        }
        if (!portfolioRepository.existsBySlugIgnoreCase(base)) {
            return base;
        }
        int counter = 2;
        while (portfolioRepository.existsBySlugIgnoreCase(base + "-" + counter)) {
            counter++;
        }
        return base + "-" + counter;
    }

    private List<String> extractSkills(GitHubBundle bundle) {
        LinkedHashSet<String> skills = new LinkedHashSet<>(bundle.aggregatedLanguages().keySet());
        for (EnrichedRepo er : bundle.repos()) {
            if (er.repo().topics() != null) {
                for (String topic : er.repo().topics()) {
                    if (skills.size() >= 18) break;
                    if (topic != null && !topic.isBlank()) {
                        skills.add(topic);
                    }
                }
            }
        }
        return new ArrayList<>(skills);
    }

    private String buildHeadline(GitHubUserDto user, List<String> skills) {
        if (skills.isEmpty()) {
            return "Software Developer & Open-Source Builder";
        }
        String top = skills.stream().limit(3).collect(Collectors.joining(" • "));
        return "Software Developer | " + top;
    }

    private PortfolioEntity findPortfolioOrThrow(String id) {
        return portfolioRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PORTFOLIO_NOT_FOUND",
                        "Portfolio '" + id + "' was not found."));
    }

    private UserEntity findUserOrThrow(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND",
                        "User record for portfolio was not found."));
    }

    private PortfolioResponse toResponse(
            PortfolioEntity p,
            UserEntity u,
            List<ProjectEntity> projects,
            Map<String, Long> languages,
            Instant lastSyncedAt
    ) {
        List<ProjectDto> projectDtos = projects.stream()
                .sorted(Comparator.comparingInt(ProjectEntity::getPosition))
                .map(pr -> new ProjectDto(
                        pr.getId(),
                        pr.getRepoName(),
                        pr.getTitle(),
                        pr.getDescription(),
                        pr.getRepositoryUrl(),
                        pr.getHomepageUrl(),
                        pr.getLanguage(),
                        fromJsonList(pr.getTopicsJson()),
                        pr.getStars(),
                        pr.getForks(),
                        pr.getRankingScore(),
                        pr.getRankingReason(),
                        pr.isFeatured(),
                        pr.isVisible(),
                        pr.getPosition(),
                        pr.isCustomProject(),
                        pr.isManuallyEdited(),
                        new ArrayList<>(pr.getEditedFieldSet())
                ))
                .toList();

        UserProfileDto userDto = new UserProfileDto(
                u.getId(),
                u.getGithubUsername(),
                u.getDisplayName(),
                u.getAvatarUrl(),
                u.getBio(),
                u.getLocation(),
                u.getGithubUrl(),
                u.getPublicRepos(),
                u.getFollowers(),
                u.getFollowing(),
                new ArrayList<>(u.getEditedFieldSet())
        );

        ContactDto contactDto = new ContactDto(
                p.getContactEmail(),
                p.getContactWebsite(),
                p.getContactLinkedin(),
                p.getContactTwitter()
        );

        return new PortfolioResponse(
                p.getId(),
                p.getSlug(),
                "completed",
                p.getTemplate(),
                p.isPublished(),
                "/u/" + p.getSlug(),
                "/u/" + p.getSlug() + "/resume.pdf",
                p.getHeadline(),
                p.getAboutText(),
                fromJsonList(p.getSkillsJson()),
                languages != null ? languages : Map.of(),
                contactDto,
                userDto,
                projectDtos,
                p.isUsingDemoData(),
                p.getDemoNotice(),
                lastSyncedAt,
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> fromJsonList(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private Map<String, Long> parseLanguageMap(GitHubSnapshotEntity snapshot) {
        if (snapshot == null || snapshot.getLanguageData() == null || snapshot.getLanguageData().isBlank()) {
            return Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(snapshot.getLanguageData(), new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    private String nonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }
}
