package com.portfolio.repositories;

import com.portfolio.models.ProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRepository extends JpaRepository<ProjectEntity, String> {
    List<ProjectEntity> findByPortfolioIdOrderByPositionAsc(String portfolioId);
    void deleteByPortfolioId(String portfolioId);
}
