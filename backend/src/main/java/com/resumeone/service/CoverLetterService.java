package com.resumeone.service;

import com.resumeone.dto.CoverLetterDto;
import com.resumeone.entity.CoverLetter;
import com.resumeone.entity.ResumeVersion;
import com.resumeone.entity.User;
import com.resumeone.exception.BadRequestException;
import com.resumeone.exception.ResourceNotFoundException;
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
public class CoverLetterService {

    @Autowired
    private CoverLetterRepository coverLetterRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResumeVersionRepository resumeVersionRepository;

    @Transactional
    public CoverLetterDto createCoverLetter(String email, CoverLetterDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ResumeVersion resumeVersion = null;
        if (dto.getResumeVersionId() != null) {
            resumeVersion = resumeVersionRepository.findById(dto.getResumeVersionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resume version not found"));
        }

        CoverLetter coverLetter = CoverLetter.builder()
                .user(user)
                .resumeVersion(resumeVersion)
                .title(dto.getTitle())
                .company(dto.getCompany())
                .role(dto.getRole())
                .content(dto.getContent())
                .notes(dto.getNotes())
                .build();

        coverLetter = coverLetterRepository.save(coverLetter);
        return mapToDto(coverLetter);
    }

    @Transactional
    public CoverLetterDto updateCoverLetter(String email, UUID id, CoverLetterDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CoverLetter coverLetter = coverLetterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cover letter not found"));

        if (!coverLetter.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this cover letter");
        }

        ResumeVersion resumeVersion = null;
        if (dto.getResumeVersionId() != null) {
            resumeVersion = resumeVersionRepository.findById(dto.getResumeVersionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resume version not found"));
        }

        coverLetter.setResumeVersion(resumeVersion);
        coverLetter.setTitle(dto.getTitle());
        coverLetter.setCompany(dto.getCompany());
        coverLetter.setRole(dto.getRole());
        coverLetter.setContent(dto.getContent());
        coverLetter.setNotes(dto.getNotes());

        coverLetter = coverLetterRepository.save(coverLetter);
        return mapToDto(coverLetter);
    }

    public List<CoverLetterDto> getCoverLetters(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return coverLetterRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteCoverLetter(String email, UUID id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CoverLetter coverLetter = coverLetterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cover letter not found"));

        if (!coverLetter.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to delete this cover letter");
        }

        coverLetterRepository.delete(coverLetter);
    }

    public CoverLetterDto mapToDto(CoverLetter cl) {
        return CoverLetterDto.builder()
                .id(cl.getId())
                .userId(cl.getUser().getId())
                .resumeVersionId(cl.getResumeVersion() != null ? cl.getResumeVersion().getId() : null)
                .resumeVersionNumber(cl.getResumeVersion() != null ? cl.getResumeVersion().getVersionNumber() : null)
                .title(cl.getTitle())
                .company(cl.getCompany())
                .role(cl.getRole())
                .content(cl.getContent())
                .notes(cl.getNotes())
                .createdAt(cl.getCreatedAt())
                .updatedAt(cl.getUpdatedAt())
                .build();
    }
}
