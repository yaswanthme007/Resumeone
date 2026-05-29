package com.resumeone.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationDto {
    private UUID id;
    private UUID userId;
    private UUID resumeVersionId;
    private String resumeVersionNumber;
    private String resumeTitle;
    private UUID coverLetterId;
    private String coverLetterTitle;
    private String companyName;
    private String role;
    private String location;
    private String status;
    private String salaryRange;
    private String applicationLink;
    private LocalDate applicationDate;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
