package com.resumeone.controller;

import com.resumeone.dto.CoverLetterDto;
import com.resumeone.service.CoverLetterService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/cover-letters")
public class CoverLetterController {

    @Autowired
    private CoverLetterService coverLetterService;

    @PostMapping
    public ResponseEntity<CoverLetterDto> createCoverLetter(Principal principal, @Valid @RequestBody CoverLetterDto dto) {
        return ResponseEntity.ok(coverLetterService.createCoverLetter(principal.getName(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CoverLetterDto> updateCoverLetter(
            Principal principal,
            @PathVariable("id") UUID id,
            @Valid @RequestBody CoverLetterDto dto) {
        return ResponseEntity.ok(coverLetterService.updateCoverLetter(principal.getName(), id, dto));
    }

    @GetMapping
    public ResponseEntity<List<CoverLetterDto>> getCoverLetters(Principal principal) {
        return ResponseEntity.ok(coverLetterService.getCoverLetters(principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteCoverLetter(Principal principal, @PathVariable("id") UUID id) {
        coverLetterService.deleteCoverLetter(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Cover letter deleted successfully"));
    }
}
