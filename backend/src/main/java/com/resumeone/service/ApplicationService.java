package com.resumeone.service;

import com.resumeone.dto.ApplicationDto;
import com.resumeone.entity.Application;
import com.resumeone.entity.CoverLetter;
import com.resumeone.entity.ResumeVersion;
import com.resumeone.entity.User;
import com.resumeone.exception.BadRequestException;
import com.resumeone.exception.ResourceNotFoundException;
import com.resumeone.repository.ApplicationRepository;
import com.resumeone.repository.CoverLetterRepository;
import com.resumeone.repository.ResumeVersionRepository;
import com.resumeone.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResumeVersionRepository resumeVersionRepository;

    @Autowired
    private CoverLetterRepository coverLetterRepository;

    @Transactional
    public ApplicationDto createApplication(String email, ApplicationDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ResumeVersion resumeVersion = null;
        if (dto.getResumeVersionId() != null) {
            resumeVersion = resumeVersionRepository.findById(dto.getResumeVersionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resume version not found"));
        }

        CoverLetter coverLetter = null;
        if (dto.getCoverLetterId() != null) {
            coverLetter = coverLetterRepository.findById(dto.getCoverLetterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cover letter not found"));
        }

        Application application = Application.builder()
                .user(user)
                .resumeVersion(resumeVersion)
                .coverLetter(coverLetter)
                .companyName(dto.getCompanyName())
                .role(dto.getRole())
                .location(dto.getLocation())
                .status(dto.getStatus() != null ? dto.getStatus() : "APPLIED")
                .salaryRange(dto.getSalaryRange())
                .applicationLink(dto.getApplicationLink())
                .applicationDate(dto.getApplicationDate())
                .notes(dto.getNotes())
                .build();

        application = applicationRepository.save(application);
        return mapToDto(application);
    }

    @Transactional
    public ApplicationDto updateApplication(String email, UUID id, ApplicationDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this application");
        }

        ResumeVersion resumeVersion = null;
        if (dto.getResumeVersionId() != null) {
            resumeVersion = resumeVersionRepository.findById(dto.getResumeVersionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resume version not found"));
        }

        CoverLetter coverLetter = null;
        if (dto.getCoverLetterId() != null) {
            coverLetter = coverLetterRepository.findById(dto.getCoverLetterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cover letter not found"));
        }

        application.setResumeVersion(resumeVersion);
        application.setCoverLetter(coverLetter);
        application.setCompanyName(dto.getCompanyName());
        application.setRole(dto.getRole());
        application.setLocation(dto.getLocation());
        application.setStatus(dto.getStatus());
        application.setSalaryRange(dto.getSalaryRange());
        application.setApplicationLink(dto.getApplicationLink());
        application.setApplicationDate(dto.getApplicationDate());
        application.setNotes(dto.getNotes());

        application = applicationRepository.save(application);
        return mapToDto(application);
    }

    @Transactional
    public ApplicationDto updateStatus(String email, UUID id, String status) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this application");
        }

        application.setStatus(status);
        application = applicationRepository.save(application);
        return mapToDto(application);
    }

    public List<ApplicationDto> getApplications(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return applicationRepository.findByUserIdOrderByApplicationDateDesc(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ApplicationDto getApplicationDetails(String email, UUID id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this application");
        }

        return mapToDto(application);
    }

    @Transactional
    public void deleteApplication(String email, UUID id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to delete this application");
        }

        applicationRepository.delete(application);
    }

    public ApplicationDto mapToDto(Application app) {
        return ApplicationDto.builder()
                .id(app.getId())
                .userId(app.getUser().getId())
                .resumeVersionId(app.getResumeVersion() != null ? app.getResumeVersion().getId() : null)
                .resumeVersionNumber(app.getResumeVersion() != null ? app.getResumeVersion().getVersionNumber() : null)
                .resumeTitle(app.getResumeVersion() != null ? app.getResumeVersion().getResume().getTitle() : null)
                .coverLetterId(app.getCoverLetter() != null ? app.getCoverLetter().getId() : null)
                .coverLetterTitle(app.getCoverLetter() != null ? app.getCoverLetter().getTitle() : null)
                .companyName(app.getCompanyName())
                .role(app.getRole())
                .location(app.getLocation())
                .status(app.getStatus())
                .salaryRange(app.getSalaryRange())
                .applicationLink(app.getApplicationLink())
                .applicationDate(app.getApplicationDate())
                .notes(app.getNotes())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
