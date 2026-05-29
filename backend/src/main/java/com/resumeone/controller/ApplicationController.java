package com.resumeone.controller;

import com.resumeone.dto.ApplicationDto;
import com.resumeone.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @PostMapping
    public ResponseEntity<ApplicationDto> createApplication(Principal principal, @Valid @RequestBody ApplicationDto dto) {
        return ResponseEntity.ok(applicationService.createApplication(principal.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApplicationDto> updateApplication(
            Principal principal,
            @PathVariable("id") UUID id,
            @Valid @RequestBody ApplicationDto dto) {
        return ResponseEntity.ok(applicationService.updateApplication(principal.getName(), id, dto));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApplicationDto> updateStatus(
            Principal principal,
            @PathVariable("id") UUID id,
            @RequestBody Map<String, String> request) {
        String status = request.get("status");
        return ResponseEntity.ok(applicationService.updateStatus(principal.getName(), id, status));
    }

    @GetMapping
    public ResponseEntity<List<ApplicationDto>> getApplications(Principal principal) {
        return ResponseEntity.ok(applicationService.getApplications(principal.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApplicationDto> getApplicationDetails(Principal principal, @PathVariable("id") UUID id) {
        return ResponseEntity.ok(applicationService.getApplicationDetails(principal.getName(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteApplication(Principal principal, @PathVariable("id") UUID id) {
        applicationService.deleteApplication(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Application deleted successfully"));
    }
}
