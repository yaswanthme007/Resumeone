package com.resumeone.repository;

import com.resumeone.entity.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReminderRepository extends JpaRepository<Reminder, UUID> {
    List<Reminder> findByUserIdOrderByReminderDateAsc(UUID userId);
    List<Reminder> findByUserIdAndStatusOrderByReminderDateAsc(UUID userId, String status);
}
