package com.portfolio.repositories;

import com.portfolio.models.PortfolioEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PortfolioRepository extends JpaRepository<PortfolioEntity, String> {
    Optional<PortfolioEntity> findBySlugIgnoreCase(String slug);
    List<PortfolioEntity> findByUserIdOrderByUpdatedAtDesc(String userId);
    boolean existsBySlugIgnoreCase(String slug);
}
