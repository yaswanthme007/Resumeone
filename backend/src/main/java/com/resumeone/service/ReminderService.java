package com.resumeone.service;

import com.resumeone.dto.ReminderDto;
import com.resumeone.entity.Reminder;
import com.resumeone.entity.User;
import com.resumeone.exception.BadRequestException;
import com.resumeone.exception.ResourceNotFoundException;
import com.resumeone.repository.ReminderRepository;
import com.resumeone.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReminderService {

    @Autowired
    private ReminderRepository reminderRepository;

    @Autowired
    private UserRepository userRepository;

    public List<ReminderDto> getReminders(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return reminderRepository.findByUserIdOrderByReminderDateAsc(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReminderDto createReminder(String email, ReminderDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Reminder reminder = Reminder.builder()
                .user(user)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .reminderDate(dto.getReminderDate())
                .type(dto.getType())
                .relatedId(dto.getRelatedId())
                .status("PENDING")
                .build();

        reminder = reminderRepository.save(reminder);
        return mapToDto(reminder);
    }

    @Transactional
    public ReminderDto dismissReminder(String email, UUID reminderId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Reminder reminder = reminderRepository.findById(reminderId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));

        if (!reminder.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this reminder");
        }

        reminder.setStatus("DISMISSED");
        reminder = reminderRepository.save(reminder);
        return mapToDto(reminder);
    }

    @Transactional
    public void deleteReminder(String email, UUID reminderId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Reminder reminder = reminderRepository.findById(reminderId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));

        if (!reminder.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this reminder");
        }

        reminderRepository.delete(reminder);
    }

    public ReminderDto mapToDto(Reminder r) {
        return ReminderDto.builder()
                .id(r.getId())
                .title(r.getTitle())
                .description(r.getDescription())
                .reminderDate(r.getReminderDate())
                .type(r.getType())
                .relatedId(r.getRelatedId())
                .status(r.getStatus())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
