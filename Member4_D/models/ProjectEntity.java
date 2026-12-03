package com.portfolio.models;

import jakarta.persistence.*;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "projects")
public class ProjectEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 64)
    private String portfolioId;

    @Column(length = 200)
    private String repoName;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(length = 600)
    private String repositoryUrl;

    @Column(length = 600)
    private String homepageUrl;

    @Column(length = 80)
    private String language;

    @Column(length = 1000)
    private String topicsJson = "[]";

    private int stars;
    private int forks;
    private double rankingScore;

    @Column(length = 500)
    private String rankingReason;

    private boolean featured;
    private boolean visible = true;
    private int position;
    private boolean customProject = false;
    private boolean manuallyEdited = false;

    @Column(length = 500)
    private String editedFields = "";

    @Column(length = 64)
    private String updatedAtRemote;

    @PrePersist
    public void prePersist() {
        if (id == null || id.isBlank()) {
            id = UUID.randomUUID().toString();
        }
    }

    public Set<String> getEditedFieldSet() {
        if (editedFields == null || editedFields.isBlank()) {
            return new HashSet<>();
        }
        return new HashSet<>(Arrays.asList(editedFields.split(",")));
    }

    public void markFieldEdited(String field) {
        Set<String> set = getEditedFieldSet();
        set.add(field);
        this.editedFields = String.join(",", set);
        this.manuallyEdited = true;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getPortfolioId() { return portfolioId; }
    public void setPortfolioId(String portfolioId) { this.portfolioId = portfolioId; }

    public String getRepoName() { return repoName; }
    public void setRepoName(String repoName) { this.repoName = repoName; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getRepositoryUrl() { return repositoryUrl; }
    public void setRepositoryUrl(String repositoryUrl) { this.repositoryUrl = repositoryUrl; }

    public String getHomepageUrl() { return homepageUrl; }
    public void setHomepageUrl(String homepageUrl) { this.homepageUrl = homepageUrl; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getTopicsJson() { return topicsJson; }
    public void setTopicsJson(String topicsJson) { this.topicsJson = topicsJson; }

    public int getStars() { return stars; }
    public void setStars(int stars) { this.stars = stars; }

    public int getForks() { return forks; }
    public void setForks(int forks) { this.forks = forks; }

    public double getRankingScore() { return rankingScore; }
    public void setRankingScore(double rankingScore) { this.rankingScore = rankingScore; }

    public String getRankingReason() { return rankingReason; }
    public void setRankingReason(String rankingReason) { this.rankingReason = rankingReason; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public boolean isVisible() { return visible; }
    public void setVisible(boolean visible) { this.visible = visible; }

    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }

    public boolean isCustomProject() { return customProject; }
    public void setCustomProject(boolean customProject) { this.customProject = customProject; }

    public boolean isManuallyEdited() { return manuallyEdited; }
    public void setManuallyEdited(boolean manuallyEdited) { this.manuallyEdited = manuallyEdited; }

    public String getEditedFields() { return editedFields; }
    public void setEditedFields(String editedFields) { this.editedFields = editedFields; }

    public String getUpdatedAtRemote() { return updatedAtRemote; }
    public void setUpdatedAtRemote(String updatedAtRemote) { this.updatedAtRemote = updatedAtRemote; }
}
