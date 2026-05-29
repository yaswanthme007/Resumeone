package com.resumeone.service;

import com.resumeone.dto.AnalyticsSummaryDto;
import com.resumeone.dto.AnalyticsSummaryDto.*;
import com.resumeone.entity.*;
import com.resumeone.repository.*;
import com.resumeone.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ResumeVersionRepository resumeVersionRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private OfferRepository offerRepository;

    public AnalyticsSummaryDto getSummary(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UUID userId = user.getId();

        // 1. Gather Basic KPIs
        List<Resume> resumes = resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId);
        long totalResumes = resumes.size();
        
        long totalVersions = 0;
        for (Resume r : resumes) {
            totalVersions += resumeVersionRepository.findByResumeIdOrderByCreatedAtDesc(r.getId()).size();
        }

        List<Application> apps = applicationRepository.findByUserIdOrderByApplicationDateDesc(userId);
        long totalApplications = apps.size();

        long interviewsScheduled = interviewRepository.countByUserIdAndStatus(userId, "UPCOMING");
        long offersReceived = offerRepository.countByUserIdAndStatus(userId, "PENDING") + 
                               offerRepository.countByUserIdAndStatus(userId, "ACCEPTED");

        double successRate = totalApplications > 0 ? ((double) offersReceived / totalApplications) * 100 : 0.0;

        // 2. Applications per Month (Mock grouped from real dates for UI)
        Map<String, Long> monthlyMap = new LinkedHashMap<>();
        monthlyMap.put("Jan", 0L);
        monthlyMap.put("Feb", 0L);
        monthlyMap.put("Mar", 0L);
        monthlyMap.put("Apr", 0L);
        monthlyMap.put("May", 0L);
        monthlyMap.put("Jun", 0L);

        for (Application app : apps) {
            String month = app.getApplicationDate().format(DateTimeFormatter.ofPattern("MMM"));
            if (monthlyMap.containsKey(month)) {
                monthlyMap.put(month, monthlyMap.get(month) + 1);
            }
        }
        
        List<MonthlyCount> monthlyCounts = monthlyMap.entrySet().stream()
                .map(e -> new MonthlyCount(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        // 3. Status Breakdown
        Map<String, Long> statusMap = new HashMap<>();
        statusMap.put("Applied", 0L);
        statusMap.put("Assessment", 0L);
        statusMap.put("Online Test", 0L);
        statusMap.put("Technical Interview", 0L);
        statusMap.put("HR Interview", 0L);
        statusMap.put("Rejected", 0L);
        statusMap.put("Offer Received", 0L);
        statusMap.put("Accepted", 0L);

        for (Application app : apps) {
            String status = formatStatusLabel(app.getStatus());
            statusMap.put(status, statusMap.getOrDefault(status, 0L) + 1);
        }

        List<StatusCount> statusBreakdowns = statusMap.entrySet().stream()
                .map(e -> new StatusCount(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        // 4. Resume Usage Distribution
        Map<String, Long> resumeMap = new HashMap<>();
        for (Application app : apps) {
            if (app.getResumeVersion() != null) {
                String label = app.getResumeVersion().getResume().getTitle() + " (" + app.getResumeVersion().getVersionNumber() + ")";
                resumeMap.put(label, resumeMap.getOrDefault(label, 0L) + 1);
            }
        }

        List<ResumeUsage> resumeUsages = resumeMap.entrySet().stream()
                .map(e -> new ResumeUsage(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        // 5. Recent Activity
        List<RecentActivity> activities = new ArrayList<>();
        
        // Add latest applications
        apps.stream().limit(3).forEach(app -> {
            activities.add(RecentActivity.builder()
                    .id("app-" + app.getId())
                    .type("APPLICATION")
                    .title("Applied to " + app.getCompanyName())
                    .description("Role: " + app.getRole() + " | Status: " + formatStatusLabel(app.getStatus()))
                    .timeAgo("Recently")
                    .build());
        });

        // Add latest interviews
        List<Interview> upcomingInterviews = interviewRepository.findByUserId(userId).stream()
                .filter(i -> i.getStatus().equals("UPCOMING"))
                .limit(2)
                .collect(Collectors.toList());
                
        upcomingInterviews.forEach(i -> {
            activities.add(RecentActivity.builder()
                    .id("int-" + i.getId())
                    .type("INTERVIEW")
                    .title("Interview Scheduled")
                    .description("Round " + i.getRoundNumber() + " with " + i.getApplication().getCompanyName() + " (" + i.getInterviewType() + ")")
                    .timeAgo(i.getInterviewDate().toString() + " at " + i.getInterviewTime().toString())
                    .build());
        });

        // Sort activities (Interviews first then applications)
        activities.sort((a1, a2) -> a2.getType().compareTo(a1.getType()));

        return AnalyticsSummaryDto.builder()
                .totalResumes(totalVersions > 0 ? totalVersions : totalResumes) // Display total resume versions
                .totalApplications(totalApplications)
                .interviewsScheduled(interviewsScheduled)
                .offersReceived(offersReceived)
                .successRate(successRate)
                .applicationsPerMonth(monthlyCounts)
                .statusBreakdown(statusBreakdowns)
                .resumeUsageDistribution(resumeUsages)
                .recentActivities(activities)
                .build();
    }

    private String formatStatusLabel(String status) {
        if (status == null) return "Applied";
        switch (status.toUpperCase()) {
            case "APPLIED": return "Applied";
            case "ASSESSMENT": return "Assessment";
            case "ONLINE_TEST": return "Online Test";
            case "TECHNICAL_INTERVIEW": return "Technical Interview";
            case "HR_INTERVIEW": return "HR Interview";
            case "REJECTED": return "Rejected";
            case "OFFER_RECEIVED": return "Offer Received";
            case "ACCEPTED": return "Accepted";
            default: return status;
        }
    }
}
