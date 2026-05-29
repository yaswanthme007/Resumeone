package com.resumeone.repository;

import com.resumeone.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, UUID> {
    List<Interview> findByApplicationIdOrderByInterviewDateDesc(UUID applicationId);

    @Query("SELECT i FROM Interview i JOIN i.application a WHERE a.user.id = :userId ORDER BY i.interviewDate ASC, i.interviewTime ASC")
    List<Interview> findByUserId(@Param("userId") UUID userId);

    @Query("SELECT COUNT(i) FROM Interview i JOIN i.application a WHERE a.user.id = :userId AND i.status = :status")
    long countByUserIdAndStatus(@Param("userId") UUID userId, @Param("status") String status);
}
