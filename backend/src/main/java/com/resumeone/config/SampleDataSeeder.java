package com.resumeone.config;

import com.resumeone.entity.*;
import com.resumeone.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Component
public class SampleDataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ResumeVersionRepository resumeVersionRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private CoverLetterRepository coverLetterRepository;

    @Autowired
    private ReminderRepository reminderRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return; // Already seeded
        }

        // 1. Create Test User
        User user = User.builder()
                .email("test@resumeone.com")
                .password(passwordEncoder.encode("Password123!"))
                .name("Alex Morgan")
                .college("Tech University")
                .graduationYear("2026")
                .targetRole("Full Stack Software Engineer")
                .build();
        user = userRepository.save(user);

        // 2. Create Resumes (Parent metadata)
        Resume backendResume = Resume.builder()
                .user(user)
                .title("Backend Engineering Resume")
                .description("Version history tailored for Java, Spring Boot, and cloud architecture positions.")
                .tags("Backend, Java, Spring Boot, Microservices, Cloud")
                .build();
        backendResume = resumeRepository.save(backendResume);

        Resume frontendResume = Resume.builder()
                .user(user)
                .title("Frontend Developer Resume")
                .description("Tailored for React, TypeScript, Next.js, and CSS UI positions.")
                .tags("Frontend, React, TypeScript, Next.js, CSS")
                .build();
        frontendResume = resumeRepository.save(frontendResume);

        Resume generalResume = Resume.builder()
                .user(user)
                .title("General Full Stack Resume")
                .description("Master resume for full stack developer general applications.")
                .tags("Full Stack, Java, React, SQL")
                .build();
        generalResume = resumeRepository.save(generalResume);

        // 3. Create 25 Resume Versions across the 3 parent resumes
        List<ResumeVersion> versions = new ArrayList<>();
        
        // Backend Versions: V1.0 to V1.8
        for (int i = 0; i < 9; i++) {
            double ver = 1.0 + (i * 0.1);
            String verStr = String.format("V%.1f", ver);
            
            String addedSkills = i == 0 ? "Java Core, OOP, SQL" : 
                                 i == 1 ? "Spring Boot, REST APIs" : 
                                 i == 2 ? "Docker, CI/CD pipelines" : 
                                 i == 3 ? "AWS S3, EC2 instances" :
                                 i == 4 ? "Kubernetes, Helm Charts" :
                                 i == 5 ? "Redis Caching, Apache Kafka" :
                                 i == 6 ? "GraphQL, Spring WebFlux" :
                                 i == 7 ? "Terraform Infrastructure" : "System Design Patterns";

            String removedSkills = i > 2 ? "Java Core (marked as assumed)" : "";
            String updatedProjects = i == 0 ? "Created E-Commerce API" : "Refactored Payment Gateway microservices";

            ResumeVersion v = ResumeVersion.builder()
                    .resume(backendResume)
                    .versionNumber(verStr)
                    .fileName("Alex_Morgan_Backend_" + verStr.replace(".", "_") + ".pdf")
                    .storageUrl("/uploads/mock-backend-" + i + ".pdf")
                    .notes("Iteration adding " + addedSkills)
                    .tags("Backend, Java, Spring Boot" + (i > 3 ? ", Cloud, AWS" : ""))
                    .comparisonAddedSkills(addedSkills)
                    .comparisonRemovedSkills(removedSkills)
                    .comparisonUpdatedProjects(updatedProjects)
                    .build();
            versions.add(resumeVersionRepository.save(v));
        }

        // Frontend Versions: V1.0 to V1.8
        for (int i = 0; i < 9; i++) {
            double ver = 1.0 + (i * 0.1);
            String verStr = String.format("V%.1f", ver);

            String addedSkills = i == 0 ? "HTML5, CSS3, Javascript ES6" : 
                                 i == 1 ? "React JS, Redux State Toolkits" : 
                                 i == 2 ? "TypeScript, Next.js 13 Pages Router" : 
                                 i == 3 ? "Tailwind CSS Layouts" :
                                 i == 4 ? "Framer Motion animations, UI accessibility" :
                                 i == 5 ? "Next.js 14 App Router, Server Actions" :
                                 i == 6 ? "Zustand State, React Query (TanStack)" :
                                 i == 7 ? "Vite build system, Unit testing Jest" : "Next.js 15, React 19 upgrades";

            String removedSkills = i > 3 ? "Basic HTML/CSS details" : "";
            String updatedProjects = i == 0 ? "Portfolio Website" : "Dashboard UI redesign using React";

            ResumeVersion v = ResumeVersion.builder()
                    .resume(frontendResume)
                    .versionNumber(verStr)
                    .fileName("Alex_Morgan_Frontend_" + verStr.replace(".", "_") + ".pdf")
                    .storageUrl("/uploads/mock-frontend-" + i + ".pdf")
                    .notes("Iteration adding " + addedSkills)
                    .tags("Frontend, React, TS, CSS" + (i > 4 ? ", NextJS" : ""))
                    .comparisonAddedSkills(addedSkills)
                    .comparisonRemovedSkills(removedSkills)
                    .comparisonUpdatedProjects(updatedProjects)
                    .build();
            versions.add(resumeVersionRepository.save(v));
        }

        // General Full Stack Versions: V1.0 to V1.6
        for (int i = 0; i < 7; i++) {
            double ver = 1.0 + (i * 0.1);
            String verStr = String.format("V%.1f", ver);

            String addedSkills = i == 0 ? "Java, React, SQL" : 
                                 i == 1 ? "Node.js express backend helper" : 
                                 i == 2 ? "PostgreSQL migrations, Flyway" : 
                                 i == 3 ? "Python Flask scripting" :
                                 i == 4 ? "Docker compose multi-container setup" :
                                 i == 5 ? "GraphQL integration" : "Supabase OAuth sessions";

            ResumeVersion v = ResumeVersion.builder()
                    .resume(generalResume)
                    .versionNumber(verStr)
                    .fileName("Alex_Morgan_FullStack_" + verStr.replace(".", "_") + ".pdf")
                    .storageUrl("/uploads/mock-general-" + i + ".pdf")
                    .notes("Full Stack version " + verStr)
                    .tags("Full Stack, Hybrid, SQL")
                    .comparisonAddedSkills(addedSkills)
                    .comparisonRemovedSkills("")
                    .comparisonUpdatedProjects("Built multi-container tracking app")
                    .build();
            versions.add(resumeVersionRepository.save(v));
        }

        // 4. Create Cover Letters (Pre-linked)
        CoverLetter cl1 = CoverLetter.builder()
                .user(user)
                .resumeVersion(versions.get(8)) // Backend v1.8
                .title("Stripe Backend Application")
                .company("Stripe")
                .role("Senior Backend Developer")
                .content("Dear Stripe Hiring Team,\n\nI am thrilled to apply for the Backend Engineer position at Stripe. I have been following Stripe's API architectures...")
                .notes("Focus on distributed systems and financial ledgers security.")
                .build();
        cl1 = coverLetterRepository.save(cl1);

        CoverLetter cl2 = CoverLetter.builder()
                .user(user)
                .resumeVersion(versions.get(17)) // Frontend v1.8
                .title("Linear Frontend Role")
                .company("Linear")
                .role("Product Frontend Engineer")
                .content("Dear Linear Team,\n\nI admire Linear's devotion to speed, keyboard navigation, and aesthetics. As a frontend engineer...")
                .notes("Emphasize Framer Motion animations and Next.js static optimizations.")
                .build();
        cl2 = coverLetterRepository.save(cl2);

        // 5. Create 100 Applications spanning from 6 months ago to the present
        String[] companies = {"Google", "Stripe", "Linear", "Vercel", "GitHub", "Microsoft", "Amazon", "Netflix", "Meta", "Slack",
                              "Uber", "Airbnb", "Snowflake", "Datadog", "Cloudflare", "Figma", "Canva", "Atlassian", "Zoom", "Coinbase",
                              "Shopify", "HubSpot", "Salesforce", "DocuSign", "Reddit", "Pinterest", "Spotify", "TikTok", "Adobe", "Apple"};
        String[] roles = {"Software Engineer", "Backend Developer", "Frontend Engineer", "Full Stack Developer", "Intern Developer", "Cloud Engineer"};
        String[] locations = {"San Francisco, CA (Hybrid)", "New York, NY (Onsite)", "Remote (USA)", "Austin, TX (Hybrid)", "Seattle, WA (Onsite)"};
        String[] statuses = {"APPLIED", "ASSESSMENT", "ONLINE_TEST", "TECHNICAL_INTERVIEW", "HR_INTERVIEW", "REJECTED", "OFFER_RECEIVED", "ACCEPTED"};
        String[] salaries = {"$120,000 - $140,000", "$150,000 - $180,000", "$90,000 - $110,000", "$160,000 - $200,000", "$130,000 - $150,000"};

        Random rand = new Random(42); // Seeded for reproducibility
        List<Application> applicationsList = new ArrayList<>();

        for (int i = 0; i < 100; i++) {
            String company = companies[rand.nextInt(companies.length)];
            String role = roles[rand.nextInt(roles.length)];
            String loc = locations[rand.nextInt(locations.length)];
            String salary = salaries[rand.nextInt(salaries.length)];
            
            // Generate date distributed over past 6 months
            int daysAgo = rand.nextInt(180);
            LocalDate appDate = LocalDate.now().minusDays(daysAgo);

            // Assign status: bias older applications to rejected/accepted, newer to applied/interview
            String status;
            if (daysAgo > 120) {
                status = rand.nextDouble() > 0.85 ? "ACCEPTED" : "REJECTED";
            } else if (daysAgo > 60) {
                status = rand.nextDouble() > 0.6 ? "REJECTED" : (rand.nextDouble() > 0.7 ? "OFFER_RECEIVED" : "HR_INTERVIEW");
            } else if (daysAgo > 15) {
                status = rand.nextDouble() > 0.5 ? "TECHNICAL_INTERVIEW" : (rand.nextDouble() > 0.4 ? "ONLINE_TEST" : "ASSESSMENT");
            } else {
                status = "APPLIED";
            }

            // Assign a random resume version
            ResumeVersion linkedVer = versions.get(rand.nextInt(versions.size()));
            
            // Connect specific cover letters to match Stripe or Linear
            CoverLetter linkedCl = null;
            if (company.equals("Stripe")) {
                linkedCl = cl1;
                linkedVer = versions.get(8); // Force backend v1.8
            } else if (company.equals("Linear")) {
                linkedCl = cl2;
                linkedVer = versions.get(17); // Force frontend v1.8
            }

            Application app = Application.builder()
                    .user(user)
                    .resumeVersion(linkedVer)
                    .coverLetter(linkedCl)
                    .companyName(company)
                    .role(role)
                    .location(loc)
                    .status(status)
                    .salaryRange(salary)
                    .applicationLink("https://" + company.toLowerCase() + ".com/careers")
                    .applicationDate(appDate)
                    .notes("Applied through referral. Resume version used: " + linkedVer.getVersionNumber() + " with tags: " + linkedVer.getTags())
                    .build();
            applicationsList.add(applicationRepository.save(app));
        }

        // 6. Create 15 Interviews (Mix of upcoming, completed, cancelled)
        List<Application> interviewApps = applicationsList.stream()
                .filter(a -> a.getStatus().equals("TECHNICAL_INTERVIEW") || a.getStatus().equals("HR_INTERVIEW") || a.getStatus().equals("OFFER_RECEIVED"))
                .limit(15)
                .collect(Collectors.toList());

        String[] interviewTypes = {"Technical Screen", "System Design", "Coding Live", "Behavioral (HR)", "Manager Round"};
        String[] interviewers = {"Sarah Jenkins (Lead Dev)", "David Miller (HM)", "Jane Doe (HR Recruiter)", "Kenji Sato (Staff Architect)"};
        
        for (int i = 0; i < interviewApps.size(); i++) {
            Application app = interviewApps.get(i);
            
            // Date distribution: some in the past (completed), some in the future (upcoming)
            LocalDate intDate;
            String status;
            if (i < 5) {
                intDate = LocalDate.now().plusDays(rand.nextInt(10) + 1); // 1-10 days in future
                status = "UPCOMING";
                
                // Also create a reminder and notification for upcoming interviews
                reminderRepository.save(Reminder.builder()
                        .user(user)
                        .title("Interview with " + app.getCompanyName())
                        .description("Prepare for " + interviewTypes[i % interviewTypes.length] + " round.")
                        .reminderDate(LocalDateTime.of(intDate, LocalTime.of(10, 0)))
                        .type("INTERVIEW")
                        .relatedId(app.getId())
                        .status("PENDING")
                        .build());

                notificationRepository.save(Notification.builder()
                        .user(user)
                        .message("Upcoming " + interviewTypes[i % interviewTypes.length] + " interview with " + app.getCompanyName() + " on " + intDate)
                        .type("INTERVIEW_ALERT")
                        .relatedId(app.getId())
                        .isRead(false)
                        .build());
            } else if (i < 13) {
                intDate = app.getApplicationDate().plusDays(rand.nextInt(14) + 7);
                status = "COMPLETED";
            } else {
                intDate = LocalDate.now().minusDays(rand.nextInt(5) + 1);
                status = "CANCELLED";
            }

            Interview interview = Interview.builder()
                    .application(app)
                    .interviewType(interviewTypes[i % interviewTypes.length])
                    .interviewDate(intDate)
                    .interviewTime(LocalTime.of(10 + (i % 5), 0))
                    .roundNumber((i % 3) + 1)
                    .interviewer(interviewers[i % interviewers.length])
                    .status(status)
                    .notes("Focus on coding performance, time complexity (Big O), and architecture scale-out. Prepare questions for HM.")
                    .build();
            interviewRepository.save(interview);
        }

        // 7. Create 3 Offers Received
        List<Application> offerApps = applicationsList.stream()
                .filter(a -> a.getStatus().equals("OFFER_RECEIVED") || a.getStatus().equals("ACCEPTED"))
                .limit(3)
                .collect(Collectors.toList());

        double[] ctcs = {145000.0, 165000.0, 155000.0};
        double[] bases = {130000.0, 145000.0, 140000.0};
        double[] bonuses = {15000.0, 20000.0, 15000.0};
        String[] workModes = {"REMOTE", "HYBRID", "ONSITE"};
        String[] benefitsArr = {
                "Health, Vision, Dental, Unlimited PTO, 401(k) matching 4%",
                "Premium Health, 25 days PTO, Stock options $50k over 4 years, Gym stipend",
                "Full Health coverage, 20 days PTO, Relocation assistance, Free lunch daily"
        };

        for (int i = 0; i < offerApps.size(); i++) {
            Application app = offerApps.get(i);
            
            // Set status: first one accepted, other two pending
            String status = i == 0 ? "ACCEPTED" : "PENDING";
            if (status.equals("ACCEPTED")) {
                app.setStatus("ACCEPTED");
                applicationRepository.save(app);
            }

            Offer offer = Offer.builder()
                    .application(app)
                    .companyName(app.getCompanyName())
                    .ctc(ctcs[i])
                    .baseSalary(bases[i])
                    .bonus(bonuses[i])
                    .location(app.getLocation())
                    .workMode(workModes[i])
                    .joiningDate(LocalDate.now().plusWeeks(6 + i))
                    .benefits(benefitsArr[i])
                    .status(status)
                    .build();
            offerRepository.save(offer);

            // Notify about offer
            notificationRepository.save(Notification.builder()
                    .user(user)
                    .message("Offer received from " + app.getCompanyName() + " for " + oCTCFormat(ctcs[i]))
                    .type("OFFER_ALERT")
                    .relatedId(app.getId())
                    .isRead(false)
                    .build());
        }
    }

    private String oCTCFormat(double ctc) {
        return String.format("$%,.0f", ctc);
    }
}
