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
public class ReminderDto {
    private UUID id;
    private String title;
    private String description;
    private LocalDateTime reminderDate;
    private String type;
    private UUID relatedId;
    private String status;
    private LocalDateTime createdAt;
}
