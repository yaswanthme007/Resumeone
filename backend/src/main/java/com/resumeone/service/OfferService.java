package com.resumeone.service;

import com.resumeone.dto.OfferDto;
import com.resumeone.entity.Application;
import com.resumeone.entity.Offer;
import com.resumeone.entity.User;
import com.resumeone.exception.BadRequestException;
import com.resumeone.exception.ResourceNotFoundException;
import com.resumeone.repository.ApplicationRepository;
import com.resumeone.repository.OfferRepository;
import com.resumeone.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class OfferService {

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public OfferDto createOffer(String email, OfferDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(dto.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this application");
        }

        Offer offer = Offer.builder()
                .application(application)
                .companyName(dto.getCompanyName())
                .ctc(dto.getCtc())
                .baseSalary(dto.getBaseSalary())
                .bonus(dto.getBonus() != null ? dto.getBonus() : 0.0)
                .location(dto.getLocation())
                .workMode(dto.getWorkMode())
                .joiningDate(dto.getJoiningDate())
                .benefits(dto.getBenefits())
                .status(dto.getStatus() != null ? dto.getStatus() : "PENDING")
                .build();

        offer = offerRepository.save(offer);
        
        // Auto-update application status to OFFER_RECEIVED if not already set
        if (!application.getStatus().equals("OFFER_RECEIVED") && !application.getStatus().equals("ACCEPTED")) {
            application.setStatus("OFFER_RECEIVED");
            applicationRepository.save(application);
        }

        return mapToDto(offer);
    }

    @Transactional
    public OfferDto updateOffer(String email, UUID id, OfferDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found"));

        if (!offer.getApplication().getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this offer");
        }

        offer.setCompanyName(dto.getCompanyName());
        offer.setCtc(dto.getCtc());
        offer.setBaseSalary(dto.getBaseSalary());
        offer.setBonus(dto.getBonus() != null ? dto.getBonus() : 0.0);
        offer.setLocation(dto.getLocation());
        offer.setWorkMode(dto.getWorkMode());
        offer.setJoiningDate(dto.getJoiningDate());
        offer.setBenefits(dto.getBenefits());
        offer.setStatus(dto.getStatus());

        offer = offerRepository.save(offer);
        return mapToDto(offer);
    }

    public List<OfferDto> getOffers(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return offerRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteOffer(String email, UUID id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found"));

        if (!offer.getApplication().getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to delete this offer");
        }

        offerRepository.delete(offer);
    }

    public OfferDto mapToDto(Offer offer) {
        return OfferDto.builder()
                .id(offer.getId())
                .applicationId(offer.getApplication().getId())
                .companyName(offer.getCompanyName())
                .role(offer.getApplication().getRole())
                .ctc(offer.getCtc())
                .baseSalary(offer.getBaseSalary())
                .bonus(offer.getBonus())
                .location(offer.getLocation())
                .workMode(offer.getWorkMode())
                .joiningDate(offer.getJoiningDate())
                .benefits(offer.getBenefits())
                .status(offer.getStatus())
                .build();
    }
}
