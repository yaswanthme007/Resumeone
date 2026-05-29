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
public class CoverLetterDto {
    private UUID id;
    private UUID userId;
    private UUID resumeVersionId;
    private String resumeVersionNumber;
    private String title;
    private String company;
    private String role;
    private String content;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
