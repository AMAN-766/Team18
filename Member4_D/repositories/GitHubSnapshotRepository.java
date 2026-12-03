package com.portfolio.repositories;

import com.portfolio.models.GitHubSnapshotEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GitHubSnapshotRepository extends JpaRepository<GitHubSnapshotEntity, String> {
    Optional<GitHubSnapshotEntity> findTopByUserIdOrderByFetchedAtDesc(String userId);
}
