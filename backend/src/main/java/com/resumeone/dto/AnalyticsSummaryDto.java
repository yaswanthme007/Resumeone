package com.resumeone.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsSummaryDto {
    private long totalResumes;
    private long totalApplications;
    private long interviewsScheduled;
    private long offersReceived;
    private double successRate; // (offersReceived / totalApplications) * 100

    private List<MonthlyCount> applicationsPerMonth;
    private List<StatusCount> statusBreakdown;
    private List<ResumeUsage> resumeUsageDistribution;
    private List<RecentActivity> recentActivities;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyCount {
        private String month; // e.g. "Jan", "Feb"
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusCount {
        private String status;
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResumeUsage {
        private String versionLabel; // e.g. "Resume V1.1"
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RecentActivity {
        private String id;
        private String type; // "UPLOAD", "APPLICATION", "INTERVIEW", "OFFER"
        private String title;
        private String description;
        private String timeAgo;
    }
}
