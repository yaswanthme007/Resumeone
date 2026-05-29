package com.resumeone.repository;

import com.resumeone.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface OfferRepository extends JpaRepository<Offer, UUID> {
    List<Offer> findByApplicationId(UUID applicationId);

    @Query("SELECT o FROM Offer o JOIN o.application a WHERE a.user.id = :userId ORDER BY o.ctc DESC")
    List<Offer> findByUserId(@Param("userId") UUID userId);

    @Query("SELECT COUNT(o) FROM Offer o JOIN o.application a WHERE a.user.id = :userId AND o.status = :status")
    long countByUserIdAndStatus(@Param("userId") UUID userId, @Param("status") String status);
}
