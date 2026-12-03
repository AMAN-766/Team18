package com.portfolio.controllers;

import com.portfolio.services.portfolio.PortfolioDtos.PortfolioResponse;
import com.portfolio.services.portfolio.PortfolioService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PublicPortfolioController {

    private final PortfolioService portfolioService;

    public PublicPortfolioController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @GetMapping(value = "/u/{slug}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PortfolioResponse> getPublicPortfolio(@PathVariable String slug) {
        return ResponseEntity.ok(portfolioService.getPublicPortfolioBySlug(slug));
    }

    @GetMapping(value = "/u/{slug}/resume.pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> getPublicResumePdf(@PathVariable String slug) {
        byte[] pdf = portfolioService.generateResumePdfBySlug(slug);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentDisposition(ContentDisposition.attachment().filename(slug + "-resume.pdf").build());
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
