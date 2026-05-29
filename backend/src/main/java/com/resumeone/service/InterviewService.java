package com.resumeone.service;

import com.resumeone.dto.InterviewDto;
import com.resumeone.entity.Application;
import com.resumeone.entity.Interview;
import com.resumeone.entity.User;
import com.resumeone.exception.BadRequestException;
import com.resumeone.exception.ResourceNotFoundException;
import com.resumeone.repository.ApplicationRepository;
import com.resumeone.repository.InterviewRepository;
import com.resumeone.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class InterviewService {

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public InterviewDto scheduleInterview(String email, InterviewDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Application application = applicationRepository.findById(dto.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this application");
        }

        Interview interview = Interview.builder()
                .application(application)
                .interviewType(dto.getInterviewType())
                .interviewDate(dto.getInterviewDate())
                .interviewTime(dto.getInterviewTime())
                .roundNumber(dto.getRoundNumber())
                .interviewer(dto.getInterviewer())
                .status(dto.getStatus() != null ? dto.getStatus() : "UPCOMING")
                .notes(dto.getNotes())
                .build();

        interview = interviewRepository.save(interview);
        return mapToDto(interview);
    }

    @Transactional
    public InterviewDto updateInterview(String email, UUID id, InterviewDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Interview interview = interviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));

        if (!interview.getApplication().getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this interview");
        }

        interview.setInterviewType(dto.getInterviewType());
        interview.setInterviewDate(dto.getInterviewDate());
        interview.setInterviewTime(dto.getInterviewTime());
        interview.setRoundNumber(dto.getRoundNumber());
        interview.setInterviewer(dto.getInterviewer());
        interview.setStatus(dto.getStatus());
        interview.setNotes(dto.getNotes());

        interview = interviewRepository.save(interview);
        return mapToDto(interview);
    }

    public List<InterviewDto> getInterviews(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return interviewRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteInterview(String email, UUID id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Interview interview = interviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));

        if (!interview.getApplication().getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to delete this interview");
        }

        interviewRepository.delete(interview);
    }

    public InterviewDto mapToDto(Interview interview) {
        return InterviewDto.builder()
                .id(interview.getId())
                .applicationId(interview.getApplication().getId())
                .companyName(interview.getApplication().getCompanyName())
                .role(interview.getApplication().getRole())
                .interviewType(interview.getInterviewType())
                .interviewDate(interview.getInterviewDate())
                .interviewTime(interview.getInterviewTime())
                .roundNumber(interview.getRoundNumber())
                .interviewer(interview.getInterviewer())
                .status(interview.getStatus())
                .notes(interview.getNotes())
                .build();
    }
}
