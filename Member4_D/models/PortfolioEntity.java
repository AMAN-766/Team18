package com.portfolio.models;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "portfolios")
public class PortfolioEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 64)
    private String userId;

    @Column(nullable = false, unique = true, length = 150)
    private String slug;

    @Column(nullable = false, length = 40)
    private String template = "modern";

    @Column(nullable = false)
    private boolean published = false;

    @Column(length = 300)
    private String headline;

    @Column(length = 3000)
    private String aboutText;

    @Lob
    @Column(columnDefinition = "CLOB")
    private String skillsJson = "[]";

    @Column(length = 250)
    private String contactEmail;

    @Column(length = 500)
    private String contactWebsite;

    @Column(length = 500)
    private String contactLinkedin;

    @Column(length = 500)
    private String contactTwitter;

    @Column(nullable = false)
    private boolean usingDemoData = false;

    @Column(length = 500)
    private String demoNotice;

    @Column(length = 800)
    private String editedFields = "";

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    public void prePersist() {
        if (id == null || id.isBlank()) {
            id = UUID.randomUUID().toString();
        }
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = Instant.now();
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
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getTemplate() { return template; }
    public void setTemplate(String template) { this.template = template; }

    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }

    public String getHeadline() { return headline; }
    public void setHeadline(String headline) { this.headline = headline; }

    public String getAboutText() { return aboutText; }
    public void setAboutText(String aboutText) { this.aboutText = aboutText; }

    public String getSkillsJson() { return skillsJson; }
    public void setSkillsJson(String skillsJson) { this.skillsJson = skillsJson; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getContactWebsite() { return contactWebsite; }
    public void setContactWebsite(String contactWebsite) { this.contactWebsite = contactWebsite; }

    public String getContactLinkedin() { return contactLinkedin; }
    public void setContactLinkedin(String contactLinkedin) { this.contactLinkedin = contactLinkedin; }

    public String getContactTwitter() { return contactTwitter; }
    public void setContactTwitter(String contactTwitter) { this.contactTwitter = contactTwitter; }

    public boolean isUsingDemoData() { return usingDemoData; }
    public void setUsingDemoData(boolean usingDemoData) { this.usingDemoData = usingDemoData; }

    public String getDemoNotice() { return demoNotice; }
    public void setDemoNotice(String demoNotice) { this.demoNotice = demoNotice; }

    public String getEditedFields() { return editedFields; }
    public void setEditedFields(String editedFields) { this.editedFields = editedFields; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
