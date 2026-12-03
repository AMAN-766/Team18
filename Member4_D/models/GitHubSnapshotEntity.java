package com.portfolio.models;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "github_snapshots")
public class GitHubSnapshotEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 64)
    private String userId;

    @Column(nullable = false)
    private Instant fetchedAt;

    @Lob
    @Column(columnDefinition = "CLOB")
    private String repositoryData;

    @Lob
    @Column(columnDefinition = "CLOB")
    private String languageData;

    @PrePersist
    public void prePersist() {
        if (id == null || id.isBlank()) {
            id = UUID.randomUUID().toString();
        }
        if (fetchedAt == null) {
            fetchedAt = Instant.now();
        }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public Instant getFetchedAt() { return fetchedAt; }
    public void setFetchedAt(Instant fetchedAt) { this.fetchedAt = fetchedAt; }

    public String getRepositoryData() { return repositoryData; }
    public void setRepositoryData(String repositoryData) { this.repositoryData = repositoryData; }

    public String getLanguageData() { return languageData; }
    public void setLanguageData(String languageData) { this.languageData = languageData; }
}
