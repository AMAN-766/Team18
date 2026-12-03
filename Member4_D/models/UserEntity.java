package com.portfolio.models;

import jakarta.persistence.*;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "users")
public class UserEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, unique = true, length = 120)
    private String githubUsername;

    @Column(length = 200)
    private String displayName;

    @Column(length = 500)
    private String avatarUrl;

    @Column(length = 2000)
    private String bio;

    @Column(length = 200)
    private String location;

    @Column(length = 500)
    private String githubUrl;

    private int publicRepos;
    private int followers;
    private int following;

    @Column(length = 500)
    private String editedFields = "";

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
    }

    public void clearEditedField(String field) {
        Set<String> set = getEditedFieldSet();
        set.remove(field);
        this.editedFields = String.join(",", set);
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getGithubUsername() { return githubUsername; }
    public void setGithubUsername(String githubUsername) { this.githubUsername = githubUsername; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }

    public int getPublicRepos() { return publicRepos; }
    public void setPublicRepos(int publicRepos) { this.publicRepos = publicRepos; }

    public int getFollowers() { return followers; }
    public void setFollowers(int followers) { this.followers = followers; }

    public int getFollowing() { return following; }
    public void setFollowing(int following) { this.following = following; }

    public String getEditedFields() { return editedFields; }
    public void setEditedFields(String editedFields) { this.editedFields = editedFields; }
}
