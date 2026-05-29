package com.resumeone.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OfferDto {
    private UUID id;
    private UUID applicationId;
    private String companyName;
    private String role;
    private Double ctc;
    private Double baseSalary;
    private Double bonus;
    private String location;
    private String workMode;
    private LocalDate joiningDate;
    private String benefits;
    private String status;
}
