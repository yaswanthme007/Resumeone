package com.resumeone.controller;

import com.resumeone.entity.*;
import com.resumeone.repository.*;
import com.resumeone.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/export")
public class ExportController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ResumeVersionRepository resumeVersionRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private OfferRepository offerRepository;

    @GetMapping("/applications")
    public ResponseEntity<byte[]> exportApplications(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Application> apps = applicationRepository.findByUserIdOrderByApplicationDateDesc(user.getId());

        StringBuilder csv = new StringBuilder();
        csv.append("ID,Company,Role,Location,Status,Salary Range,Application Date,Link,Notes\n");

        for (Application app : apps) {
            csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                    app.getId(),
                    escapeCsv(app.getCompanyName()),
                    escapeCsv(app.getRole()),
                    escapeCsv(app.getLocation()),
                    app.getStatus(),
                    escapeCsv(app.getSalaryRange()),
                    app.getApplicationDate(),
                    escapeCsv(app.getApplicationLink()),
                    escapeCsv(app.getNotes())
            ));
        }

        return createCsvResponse(csv.toString(), "applications.csv");
    }

    @GetMapping("/resumes")
    public ResponseEntity<byte[]> exportResumes(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Resume> resumes = resumeRepository.findByUserIdOrderByUpdatedAtDesc(user.getId());

        StringBuilder csv = new StringBuilder();
        csv.append("Resume ID,Title,Description,Tags,Version Number,File Name,Notes\n");

        for (Resume r : resumes) {
            List<ResumeVersion> versions = resumeVersionRepository.findByResumeIdOrderByCreatedAtDesc(r.getId());
            if (versions.isEmpty()) {
                csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"N/A\",\"N/A\",\"N/A\"\n",
                        r.getId(),
                        escapeCsv(r.getTitle()),
                        escapeCsv(r.getDescription()),
                        escapeCsv(r.getTags())
                ));
            } else {
                for (ResumeVersion v : versions) {
                    csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                            r.getId(),
                            escapeCsv(r.getTitle()),
                            escapeCsv(r.getDescription()),
                            escapeCsv(r.getTags()),
                            escapeCsv(v.getVersionNumber()),
                            escapeCsv(v.getFileName()),
                            escapeCsv(v.getNotes())
                    ));
                }
            }
        }

        return createCsvResponse(csv.toString(), "resumes.csv");
    }

    @GetMapping("/interviews")
    public ResponseEntity<byte[]> exportInterviews(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Interview> interviews = interviewRepository.findByUserId(user.getId());

        StringBuilder csv = new StringBuilder();
        csv.append("Interview ID,Company,Role,Type,Date,Time,Round,Interviewer,Status,Notes\n");

        for (Interview i : interviews) {
            csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%d\",\"%s\",\"%s\",\"%s\"\n",
                    i.getId(),
                    escapeCsv(i.getApplication().getCompanyName()),
                    escapeCsv(i.getApplication().getRole()),
                    escapeCsv(i.getInterviewType()),
                    i.getInterviewDate(),
                    i.getInterviewTime(),
                    i.getRoundNumber() != null ? i.getRoundNumber() : 1,
                    escapeCsv(i.getInterviewer()),
                    i.getStatus(),
                    escapeCsv(i.getNotes())
            ));
        }

        return createCsvResponse(csv.toString(), "interviews.csv");
    }

    @GetMapping("/offers")
    public ResponseEntity<byte[]> exportOffers(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Offer> offers = offerRepository.findByUserId(user.getId());

        StringBuilder csv = new StringBuilder();
        csv.append("Offer ID,Company,Role,CTC (LPA),Base Salary,Bonus,Location,Work Mode,Joining Date,Status\n");

        for (Offer o : offers) {
            csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%.2f\",\"%.2f\",\"%.2f\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                    o.getId(),
                    escapeCsv(o.getCompanyName()),
                    escapeCsv(o.getApplication().getRole()),
                    o.getCtc(),
                    o.getBaseSalary(),
                    o.getBonus(),
                    escapeCsv(o.getLocation()),
                    o.getWorkMode(),
                    o.getJoiningDate(),
                    o.getStatus()
            ));
        }

        return createCsvResponse(csv.toString(), "offers.csv");
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        return value.replace("\"", "\"\"");
    }

    private ResponseEntity<byte[]> createCsvResponse(String csvContent, String filename) {
        byte[] bytes = csvContent.getBytes();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType("text/csv"))
                .contentLength(bytes.length)
                .body(bytes);
    }
}
