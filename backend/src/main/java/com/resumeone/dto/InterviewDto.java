package com.resumeone.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewDto {
    private UUID id;
    private UUID applicationId;
    private String companyName;
    private String role;
    private String interviewType;
    private LocalDate interviewDate;
    private LocalTime interviewTime;
    private Integer roundNumber;
    private String interviewer;
    private String status;
    private String notes;
}
