package com.portfolio.controllers;

import com.portfolio.models.TemplateInfo;
import com.portfolio.templates.TemplateRegistry;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/templates")
public class TemplateController {

    private final TemplateRegistry templateRegistry;

    public TemplateController(TemplateRegistry templateRegistry) {
        this.templateRegistry = templateRegistry;
    }

    @GetMapping
    public ResponseEntity<List<TemplateInfo>> getTemplates() {
        return ResponseEntity.ok(templateRegistry.getAllTemplates());
    }
}
