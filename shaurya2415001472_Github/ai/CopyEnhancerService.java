package com.portfolio.services.ai;

import com.portfolio.github.GitHubDtos.EnrichedRepo;
import com.portfolio.github.GitHubDtos.GitHubUserDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class CopyEnhancerService {

    private static final Logger log = LoggerFactory.getLogger(CopyEnhancerService.class);
    private static final Pattern MD_LINK = Pattern.compile("\\[([^\\]]+)]\\([^)]+\\)");

    private final String apiKey;
    private final String model;
    private final String apiUrl;
    private final RestClient restClient;

    public CopyEnhancerService(
            RestClient.Builder builder,
            @Value("${app.ai.api-key:}") String apiKey,
            @Value("${app.ai.model:gpt-4o-mini}") String model,
            @Value("${app.ai.api-url:https://api.openai.com/v1/chat/completions}") String apiUrl
    ) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.model = model;
        this.apiUrl = apiUrl;
        this.restClient = builder.build();
    }

    public String generateProfileSummary(GitHubUserDto profile, List<String> topLanguages, int repoCount) {
        String offline = buildOfflineSummary(profile, topLanguages, repoCount);
        if (apiKey.isBlank()) {
            return offline;
        }
        try {
            String prompt = "Write a concise, factual 2-sentence developer bio using ONLY these public GitHub facts (do not invent experience, degrees, or companies): "
                    + "Name: " + safe(profile.name(), profile.login())
                    + ", Bio: " + safe(profile.bio(), "None")
                    + ", Location: " + safe(profile.location(), "Not specified")
                    + ", Public Repos: " + repoCount
                    + ", Languages: " + String.join(", ", topLanguages);
            return callChatCompletion(prompt).orElse(offline);
        } catch (Exception ex) {
            log.debug("AI summary fallback activated: {}", ex.getMessage());
            return offline;
        }
    }

    public String enhanceRepoDescription(EnrichedRepo er) {
        String offline = buildOfflineRepoDescription(er);
        if (apiKey.isBlank()) {
            return offline;
        }
        try {
            String prompt = "Write a concise 1-2 sentence project description based ONLY on this GitHub repository metadata and README excerpt (do not invent metrics or claims): "
                    + "Repo: " + er.repo().name()
                    + ", Description: " + safe(er.repo().description(), "None")
                    + ", Language: " + safe(er.repo().language(), "Mixed")
                    + ", Topics: " + (er.repo().topics() != null ? String.join(", ", er.repo().topics()) : "None")
                    + ", README snippet: " + truncate(er.readmeSnippet(), 500);
            return callChatCompletion(prompt).orElse(offline);
        } catch (Exception ex) {
            return offline;
        }
    }

    private String buildOfflineSummary(GitHubUserDto profile, List<String> topLanguages, int repoCount) {
        String name = safe(profile.name(), profile.login());
        StringBuilder sb = new StringBuilder();
        if (profile.bio() != null && !profile.bio().isBlank()) {
            sb.append(profile.bio().trim());
            if (!sb.toString().endsWith(".")) {
                sb.append(".");
            }
            sb.append(" ");
        } else {
            sb.append(name).append(" is a software developer on GitHub");
            if (profile.location() != null && !profile.location().isBlank()) {
                sb.append(" based in ").append(profile.location().trim());
            }
            sb.append(". ");
        }

        if (!topLanguages.isEmpty()) {
            List<String> primary = topLanguages.stream().limit(4).toList();
            sb.append("Maintains ").append(repoCount).append(" public repositories with a focus on ")
              .append(String.join(", ", primary)).append(".");
        } else if (repoCount > 0) {
            sb.append("Maintains ").append(repoCount).append(" public repositories on GitHub.");
        } else {
            sb.append("Public GitHub profile ready to showcase projects and technical skills.");
        }
        return sb.toString().trim();
    }

    private String buildOfflineRepoDescription(EnrichedRepo er) {
        String desc = er.repo().description();
        if (desc != null && !desc.isBlank()) {
            String cleaned = desc.trim();
            if (er.repo().topics() != null && !er.repo().topics().isEmpty() && cleaned.length() < 140) {
                List<String> topics = er.repo().topics().stream().limit(3).toList();
                return cleaned + (cleaned.endsWith(".") ? "" : ".") + " Built around " + String.join(", ", topics) + ".";
            }
            return cleaned;
        }

        String readmeParagraph = extractFirstReadmeParagraph(er.readmeSnippet());
        if (!readmeParagraph.isBlank()) {
            return readmeParagraph;
        }

        List<String> langs = er.languages() != null ? new ArrayList<>(er.languages().keySet()) : Collections.emptyList();
        String langText = !langs.isEmpty()
                ? String.join(" / ", langs.stream().limit(2).toList())
                : safe(er.repo().language(), "software");
        return "Public " + langText + " repository (" + er.repo().name() + ") hosted on GitHub.";
    }

    private String extractFirstReadmeParagraph(String readme) {
        if (readme == null || readme.isBlank()) return "";
        String[] lines = readme.split("\\r?\\n");
        StringBuilder para = new StringBuilder();
        for (String raw : lines) {
            String line = raw.trim();
            if (line.isEmpty()) {
                if (para.length() > 30) break;
                continue;
            }
            if (line.startsWith("#") || line.startsWith("!") || line.startsWith("[![") || line.startsWith("<") || line.startsWith("```")) {
                continue;
            }
            String cleaned = MD_LINK.matcher(line).replaceAll("$1")
                    .replace("`", "")
                    .replace("**", "")
                    .replace("*", "")
                    .trim();
            if (!cleaned.isBlank()) {
                if (para.length() > 0) para.append(" ");
                para.append(cleaned);
                if (para.length() >= 180) break;
            }
        }
        return truncate(para.toString(), 220);
    }

    @SuppressWarnings("unchecked")
    private Optional<String> callChatCompletion(String prompt) {
        Map<String, Object> payload = Map.of(
                "model", model,
                "temperature", 0.3,
                "max_tokens", 120,
                "messages", List.of(
                        Map.of("role", "system", "content", "You write factual, concise developer portfolio copy without inventing any facts."),
                        Map.of("role", "user", "content", prompt)
                )
        );
        Map<String, Object> response = restClient.post()
                .uri(apiUrl)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);
        if (response == null) return Optional.empty();
        Object choicesObj = response.get("choices");
        if (choicesObj instanceof List<?> choices && !choices.isEmpty()) {
            Object first = choices.get(0);
            if (first instanceof Map<?, ?> firstMap) {
                Object msgObj = firstMap.get("message");
                if (msgObj instanceof Map<?, ?> msgMap && msgMap.get("content") != null) {
                    return Optional.of(msgMap.get("content").toString().trim());
                }
            }
        }
        return Optional.empty();
    }

    private String safe(String val, String fallback) {
        return (val != null && !val.isBlank()) ? val.trim() : fallback;
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max - 3) + "...";
    }
}
