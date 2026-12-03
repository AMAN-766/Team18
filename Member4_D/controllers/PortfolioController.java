package com.portfolio.controllers;

import com.portfolio.services.portfolio.PortfolioDtos.*;
import com.portfolio.services.portfolio.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/portfolios")
public class PortfolioController {

    private final PortfolioService portfolioService;

    public PortfolioController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @PostMapping("/generate")
    public ResponseEntity<PortfolioResponse> generate(@Valid @RequestBody GenerateRequest request) {
        return ResponseEntity.ok(portfolioService.generatePortfolio(request));
    }

    @GetMapping
    public ResponseEntity<List<PortfolioResponse>> listRecent() {
        return ResponseEntity.ok(portfolioService.listRecentPortfolios());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PortfolioResponse> getById(@PathVariable String id) {
        return ResponseEntity.ok(portfolioService.getPortfolio(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<PortfolioResponse> update(@PathVariable String id, @RequestBody UpdatePortfolioRequest request) {
        return ResponseEntity.ok(portfolioService.updatePortfolio(id, request));
    }

    @PostMapping("/{id}/resync")
    public ResponseEntity<PortfolioResponse> resync(@PathVariable String id) {
        return ResponseEntity.ok(portfolioService.resyncPortfolio(id));
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<PortfolioResponse> publish(@PathVariable String id) {
        return ResponseEntity.ok(portfolioService.setPublished(id, true));
    }

    @PostMapping("/{id}/unpublish")
    public ResponseEntity<PortfolioResponse> unpublish(@PathVariable String id) {
        return ResponseEntity.ok(portfolioService.setPublished(id, false));
    }

    @GetMapping(value = "/{id}/resume.pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadResumeById(@PathVariable String id) {
        byte[] pdf = portfolioService.generateResumePdfById(id);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentDisposition(ContentDisposition.inline().filename("resume.pdf").build());
        return ResponseEntity.ok().headers(headers).contentType(MediaType.APPLICATION_PDF).body(pdf);
    }
}
