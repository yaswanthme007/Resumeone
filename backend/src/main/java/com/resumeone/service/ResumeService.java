package com.resumeone.service;

import com.resumeone.dto.ResumeDto;
import com.resumeone.dto.ResumeVersionDto;
import com.resumeone.entity.Resume;
import com.resumeone.entity.ResumeVersion;
import com.resumeone.entity.User;
import com.resumeone.exception.BadRequestException;
import com.resumeone.exception.ResourceNotFoundException;
import com.resumeone.repository.ResumeRepository;
import com.resumeone.repository.ResumeVersionRepository;
import com.resumeone.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ResumeService {

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ResumeVersionRepository resumeVersionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Transactional
    public ResumeDto createResume(String email, String title, String description, String tags) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = Resume.builder()
                .user(user)
                .title(title)
                .description(description)
                .tags(tags)
                .build();

        resume = resumeRepository.save(resume);
        return mapToDto(resume);
    }

    @Transactional
    public ResumeVersionDto addVersion(String email, UUID resumeId, String versionNumber, MultipartFile file,
                                       String notes, String tags, String addedSkills, String removedSkills, 
                                       String updatedProjects) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (!resume.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this resume");
        }

        String fileUrl = fileStorageService.storeFile(file);

        ResumeVersion version = ResumeVersion.builder()
                .resume(resume)
                .versionNumber(versionNumber)
                .fileName(file.getOriginalFilename())
                .storageUrl(fileUrl)
                .notes(notes)
                .tags(tags)
                .comparisonAddedSkills(addedSkills)
                .comparisonRemovedSkills(removedSkills)
                .comparisonUpdatedProjects(updatedProjects)
                .build();

        version = resumeVersionRepository.save(version);
        
        // Update tags on parent resume if new tags are present
        if (tags != null && !tags.isBlank()) {
            String currentTags = resume.getTags();
            if (currentTags == null || currentTags.isBlank()) {
                resume.setTags(tags);
            } else {
                // Add unique tags
                String merged = currentTags + ", " + tags;
                resume.setTags(merged);
            }
            resumeRepository.save(resume);
        }

        return mapVersionToDto(version);
    }

    public List<ResumeDto> getResumes(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ResumeDto getResumeDetails(String email, UUID resumeId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (!resume.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this resume");
        }

        return mapToDto(resume);
    }

    @Transactional
    public void deleteResume(String email, UUID resumeId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        if (!resume.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to delete this resume");
        }

        resumeRepository.delete(resume);
    }

    public ResumeDto mapToDto(Resume resume) {
        List<ResumeVersionDto> versions = resumeVersionRepository.findByResumeIdOrderByCreatedAtDesc(resume.getId())
                .stream()
                .map(this::mapVersionToDto)
                .collect(Collectors.toList());

        return ResumeDto.builder()
                .id(resume.getId())
                .title(resume.getTitle())
                .description(resume.getDescription())
                .tags(resume.getTags())
                .createdAt(resume.getCreatedAt())
                .updatedAt(resume.getUpdatedAt())
                .versions(versions)
                .build();
    }

    public ResumeVersionDto mapVersionToDto(ResumeVersion version) {
        return ResumeVersionDto.builder()
                .id(version.getId())
                .resumeId(version.getResume().getId())
                .versionNumber(version.getVersionNumber())
                .fileName(version.getFileName())
                .storageUrl(version.getStorageUrl())
                .notes(version.getNotes())
                .tags(version.getTags())
                .comparisonAddedSkills(version.getComparisonAddedSkills())
                .comparisonRemovedSkills(version.getComparisonRemovedSkills())
                .comparisonUpdatedProjects(version.getComparisonUpdatedProjects())
                .createdAt(version.getCreatedAt())
                .build();
    }
}
