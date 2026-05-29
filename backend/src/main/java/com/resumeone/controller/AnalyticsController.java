package com.resumeone.controller;

import com.resumeone.dto.AnalyticsSummaryDto;
import com.resumeone.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping
    public ResponseEntity<AnalyticsSummaryDto> getSummary(Principal principal) {
        return ResponseEntity.ok(analyticsService.getSummary(principal.getName()));
    }
}
