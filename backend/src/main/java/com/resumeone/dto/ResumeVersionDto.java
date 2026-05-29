package com.resumeone.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeVersionDto {
    private UUID id;
    private UUID resumeId;
    private String versionNumber;
    private String fileName;
    private String storageUrl;
    private String notes;
    private String tags;
    private String comparisonAddedSkills;
    private String comparisonRemovedSkills;
    private String comparisonUpdatedProjects;
    private LocalDateTime createdAt;
}
