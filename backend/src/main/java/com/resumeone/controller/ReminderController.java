package com.resumeone.controller;

import com.resumeone.dto.ReminderDto;
import com.resumeone.service.ReminderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/reminders")
public class ReminderController {

    @Autowired
    private ReminderService reminderService;

    @GetMapping
    public ResponseEntity<List<ReminderDto>> getReminders(Principal principal) {
        return ResponseEntity.ok(reminderService.getReminders(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<ReminderDto> createReminder(Principal principal, @Valid @RequestBody ReminderDto dto) {
        return ResponseEntity.ok(reminderService.createReminder(principal.getName(), dto));
    }

    @PatchMapping("/{id}/dismiss")
    public ResponseEntity<ReminderDto> dismissReminder(Principal principal, @PathVariable("id") UUID id) {
        return ResponseEntity.ok(reminderService.dismissReminder(principal.getName(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteReminder(Principal principal, @PathVariable("id") UUID id) {
        reminderService.deleteReminder(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Reminder deleted successfully"));
    }
}
