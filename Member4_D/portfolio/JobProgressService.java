package com.portfolio.services.portfolio;

import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class JobProgressService {

    public record JobStageEvent(
            String jobId,
            int step,
            int totalSteps,
            String stage,
            String message,
            String status,
            int percent,
            String portfolioId,
            String slug,
            String timestamp
    ) {}

    private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();
    private final Map<String, JobStageEvent> latestEvents = new ConcurrentHashMap<>();

    public SseEmitter subscribe(String jobId) {
        SseEmitter emitter = new SseEmitter(180_000L);
        emitters.computeIfAbsent(jobId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeEmitter(jobId, emitter));
        emitter.onTimeout(() -> removeEmitter(jobId, emitter));
        emitter.onError(e -> removeEmitter(jobId, emitter));

        JobStageEvent existing = latestEvents.get(jobId);
        if (existing != null) {
            try {
                emitter.send(SseEmitter.event().name("progress").data(existing));
                if ("completed".equals(existing.status()) || "failed".equals(existing.status())) {
                    emitter.complete();
                }
            } catch (IOException ignored) {
                removeEmitter(jobId, emitter);
            }
        }
        return emitter;
    }

    public void emit(String jobId, int step, int totalSteps, String stage, String message, String status, String portfolioId, String slug) {
        if (jobId == null || jobId.isBlank()) {
            return;
        }
        int percent = Math.min(100, Math.max(0, (int) Math.round((step * 100.0) / totalSteps)));
        JobStageEvent event = new JobStageEvent(
                jobId, step, totalSteps, stage, message, status, percent, portfolioId, slug, Instant.now().toString()
        );
        latestEvents.put(jobId, event);

        List<SseEmitter> list = emitters.get(jobId);
        if (list != null) {
            for (SseEmitter emitter : list) {
                try {
                    emitter.send(SseEmitter.event().name("progress").data(event));
                    if ("completed".equals(status) || "failed".equals(status)) {
                        emitter.complete();
                    }
                } catch (IOException ex) {
                    removeEmitter(jobId, emitter);
                }
            }
        }
    }

    public JobStageEvent getLatest(String jobId) {
        return latestEvents.get(jobId);
    }

    private void removeEmitter(String jobId, SseEmitter emitter) {
        List<SseEmitter> list = emitters.get(jobId);
        if (list != null) {
            list.remove(emitter);
            if (list.isEmpty()) {
                emitters.remove(jobId);
            }
        }
    }
}
