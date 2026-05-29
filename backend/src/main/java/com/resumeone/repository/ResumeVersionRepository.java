package com.resumeone.repository;

import com.resumeone.entity.ResumeVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ResumeVersionRepository extends JpaRepository<ResumeVersion, UUID> {
    List<ResumeVersion> findByResumeIdOrderByCreatedAtDesc(UUID resumeId);
    Optional<ResumeVersion> findFirstByResumeIdOrderByCreatedAtDesc(UUID resumeId);
}
