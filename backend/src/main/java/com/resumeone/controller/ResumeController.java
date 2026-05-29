package com.resumeone.controller;

import com.resumeone.dto.ResumeDto;
import com.resumeone.dto.ResumeVersionDto;
import com.resumeone.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @PostMapping
    public ResponseEntity<ResumeDto> createResume(Principal principal, @RequestBody Map<String, String> request) {
        String title = request.get("title");
        String description = request.get("description");
        String tags = request.get("tags");
        return ResponseEntity.ok(resumeService.createResume(principal.getName(), title, description, tags));
    }

    @PostMapping(value = "/{id}/versions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeVersionDto> addVersion(
            Principal principal,
            @PathVariable("id") UUID resumeId,
            @RequestParam("versionNumber") String versionNumber,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam(value = "tags", required = false) String tags,
            @RequestParam(value = "addedSkills", required = false) String addedSkills,
            @RequestParam(value = "removedSkills", required = false) String removedSkills,
            @RequestParam(value = "updatedProjects", required = false) String updatedProjects) {
        
        return ResponseEntity.ok(resumeService.addVersion(
                principal.getName(),
                resumeId,
                versionNumber,
                file,
                notes,
                tags,
                addedSkills,
                removedSkills,
                updatedProjects
        ));
    }

    @GetMapping
    public ResponseEntity<List<ResumeDto>> getResumes(Principal principal) {
        return ResponseEntity.ok(resumeService.getResumes(principal.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResumeDto> getResumeDetails(Principal principal, @PathVariable("id") UUID id) {
        return ResponseEntity.ok(resumeService.getResumeDetails(principal.getName(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteResume(Principal principal, @PathVariable("id") UUID id) {
        resumeService.deleteResume(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully"));
    }
}
