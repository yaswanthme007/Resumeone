package com.resumeone.controller;

import com.resumeone.dto.InterviewDto;
import com.resumeone.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    @Autowired
    private InterviewService interviewService;

    @PostMapping
    public ResponseEntity<InterviewDto> scheduleInterview(Principal principal, @Valid @RequestBody InterviewDto dto) {
        return ResponseEntity.ok(interviewService.scheduleInterview(principal.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InterviewDto> updateInterview(
            Principal principal,
            @PathVariable("id") UUID id,
            @Valid @RequestBody InterviewDto dto) {
        return ResponseEntity.ok(interviewService.updateInterview(principal.getName(), id, dto));
    }

    @GetMapping
    public ResponseEntity<List<InterviewDto>> getInterviews(Principal principal) {
        return ResponseEntity.ok(interviewService.getInterviews(principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteInterview(Principal principal, @PathVariable("id") UUID id) {
        interviewService.deleteInterview(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Interview deleted successfully"));
    }
}
