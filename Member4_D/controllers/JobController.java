package com.portfolio.controllers;

import com.portfolio.services.portfolio.JobProgressService;
import com.portfolio.services.portfolio.JobProgressService.JobStageEvent;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Instant;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobProgressService jobProgressService;

    public JobController(JobProgressService jobProgressService) {
        this.jobProgressService = jobProgressService;
    }

    @GetMapping(value = "/{id}/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamJobEvents(@PathVariable String id) {
        return jobProgressService.subscribe(id);
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobStageEvent> getJobStatus(@PathVariable String id) {
        JobStageEvent latest = jobProgressService.getLatest(id);
        if (latest == null) {
            return ResponseEntity.ok(new JobStageEvent(
                    id, 0, 7, "Queued", "Waiting for portfolio generation...", "pending", 0, null, null, Instant.now().toString()
            ));
        }
        return ResponseEntity.ok(latest);
    }
}
