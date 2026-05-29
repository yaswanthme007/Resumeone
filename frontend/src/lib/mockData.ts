import { UUID } from 'crypto';

export interface User {
  id: string;
  name: string;
  email: string;
  college: string;
  graduationYear: string;
  targetRole: string;
}

export interface ResumeVersion {
  id: string;
  resumeId: string;
  versionNumber: string;
  fileName: string;
  storageUrl: string;
  notes: string;
  tags: string;
  comparisonAddedSkills: string;
  comparisonRemovedSkills: string;
  comparisonUpdatedProjects: string;
  createdAt: string;
}

export interface Resume {
  id: string;
  title: string;
  description: string;
  tags: string;
  createdAt: string;
  updatedAt: string;
  versions: ResumeVersion[];
}

export interface CoverLetter {
  id: string;
  resumeVersionId?: string;
  resumeVersionNumber?: string;
  title: string;
  company: string;
  role: string;
  content: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  resumeVersionId?: string;
  resumeVersionNumber?: string;
  resumeTitle?: string;
  coverLetterId?: string;
  coverLetterTitle?: string;
  companyName: string;
  role: string;
  location: string;
  status: string; // APPLIED, ASSESSMENT, ONLINE_TEST, TECHNICAL_INTERVIEW, HR_INTERVIEW, REJECTED, OFFER_RECEIVED, ACCEPTED
  salaryRange: string;
  applicationLink: string;
  applicationDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Interview {
  id: string;
  applicationId: string;
  companyName: string;
  role: string;
  interviewType: string;
  interviewDate: string;
  interviewTime: string;
  roundNumber: number;
  interviewer: string;
  status: string; // UPCOMING, COMPLETED, CANCELLED
  notes: string;
}

export interface Offer {
  id: string;
  applicationId: string;
  companyName: string;
  role: string;
  ctc: number;
  baseSalary: number;
  bonus: number;
  location: string;
  workMode: string; // REMOTE, HYBRID, ONSITE
  joiningDate: string;
  benefits: string;
  status: string; // PENDING, ACCEPTED, DECLINED
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  reminderDate: string;
  type: string;
  relatedId: string;
  status: string;
}

export interface Notification {
  id: string;
  message: string;
  type: string;
  relatedId?: string;
  isRead: boolean;
  createdAt: string;
}

// Generate random UUID
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Format relative date helper
function getDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

function getDaysInFuture(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function generateSeedData() {
  const user: User = {
    id: generateUUID(),
    name: "Alex Morgan",
    email: "test@resumeone.com",
    college: "Tech University",
    graduationYear: "2026",
    targetRole: "Full Stack Software Engineer"
  };

  // 1. Resumes
  const resumes: Resume[] = [
    {
      id: generateUUID(),
      title: "Backend Engineering Resume",
      description: "Tailored for Java, Spring Boot, and cloud architecture positions.",
      tags: "Backend, Java, Spring Boot, Microservices, Cloud",
      createdAt: getDaysAgo(180),
      updatedAt: getDaysAgo(5),
      versions: []
    },
    {
      id: generateUUID(),
      title: "Frontend Developer Resume",
      description: "Tailored for React, TypeScript, Next.js, and CSS UI positions.",
      tags: "Frontend, React, TypeScript, Next.js, CSS",
      createdAt: getDaysAgo(150),
      updatedAt: getDaysAgo(10),
      versions: []
    },
    {
      id: generateUUID(),
      title: "General Full Stack Resume",
      description: "Master resume for full stack developer general applications.",
      tags: "Full Stack, Java, React, SQL",
      createdAt: getDaysAgo(120),
      updatedAt: getDaysAgo(12),
      versions: []
    }
  ];

  // 2. Generate 25 Resume Versions across the 3 parent resumes
  const versions: ResumeVersion[] = [];

  // Backend versions (V1.0 - V1.8)
  for (let i = 0; i < 9; i++) {
    const ver = (1.0 + i * 0.1).toFixed(1);
    const id = generateUUID();
    const addedSkills = i === 0 ? "Java Core, OOP, SQL" : 
                        i === 1 ? "Spring Boot, REST APIs" : 
                        i === 2 ? "Docker, CI/CD pipelines" : 
                        i === 3 ? "AWS S3, EC2 instances" :
                        i === 4 ? "Kubernetes, Helm Charts" :
                        i === 5 ? "Redis Caching, Apache Kafka" :
                        i === 6 ? "GraphQL, Spring WebFlux" :
                        i === 7 ? "Terraform Infrastructure" : "System Design Patterns";

    const v: ResumeVersion = {
      id,
      resumeId: resumes[0].id,
      versionNumber: `V${ver}`,
      fileName: `Alex_Morgan_Backend_V${ver.replace('.', '_')}.pdf`,
      storageUrl: `/uploads/mock-backend-${i}.pdf`,
      notes: `Iteration adding ${addedSkills}`,
      tags: `Backend, Java, Spring Boot${i > 3 ? ", Cloud, AWS" : ""}`,
      comparisonAddedSkills: addedSkills,
      comparisonRemovedSkills: i > 2 ? "Java Core (assumed)" : "",
      comparisonUpdatedProjects: i === 0 ? "Created E-Commerce API" : "Refactored Payment Gateway microservices",
      createdAt: new Date(new Date(resumes[0].createdAt).getTime() + i * 15 * 24 * 60 * 60 * 1000).toISOString()
    };
    versions.push(v);
    resumes[0].versions.unshift(v); // newest first
  }

  // Frontend versions (V1.0 - V1.8)
  for (let i = 0; i < 9; i++) {
    const ver = (1.0 + i * 0.1).toFixed(1);
    const id = generateUUID();
    const addedSkills = i === 0 ? "HTML5, CSS3, Javascript ES6" : 
                        i === 1 ? "React JS, Redux State Toolkits" : 
                        i === 2 ? "TypeScript, Next.js 13 Pages Router" : 
                        i === 3 ? "Tailwind CSS Layouts" :
                        i === 4 ? "Framer Motion animations, UI accessibility" :
                        i === 5 ? "Next.js 14 App Router, Server Actions" :
                        i === 6 ? "Zustand State, React Query (TanStack)" :
                        i === 7 ? "Vite build system, Unit testing Jest" : "Next.js 15, React 19 upgrades";

    const v: ResumeVersion = {
      id,
      resumeId: resumes[1].id,
      versionNumber: `V${ver}`,
      fileName: `Alex_Morgan_Frontend_V${ver.replace('.', '_')}.pdf`,
      storageUrl: `/uploads/mock-frontend-${i}.pdf`,
      notes: `Iteration adding ${addedSkills}`,
      tags: `Frontend, React, TS, CSS${i > 4 ? ", NextJS" : ""}`,
      comparisonAddedSkills: addedSkills,
      comparisonRemovedSkills: i > 3 ? "Basic HTML/CSS details" : "",
      comparisonUpdatedProjects: i === 0 ? "Portfolio Website" : "Dashboard UI redesign using React",
      createdAt: new Date(new Date(resumes[1].createdAt).getTime() + i * 15 * 24 * 60 * 60 * 1000).toISOString()
    };
    versions.push(v);
    resumes[1].versions.unshift(v); // newest first
  }

  // General Full Stack versions (V1.0 - V1.6)
  for (let i = 0; i < 7; i++) {
    const ver = (1.0 + i * 0.1).toFixed(1);
    const id = generateUUID();
    const addedSkills = i === 0 ? "Java, React, SQL" : 
                        i === 1 ? "Node.js express backend helper" : 
                        i === 2 ? "PostgreSQL migrations, Flyway" : 
                        i === 3 ? "Python Flask scripting" :
                        i === 4 ? "Docker compose multi-container setup" :
                        i === 5 ? "GraphQL integration" : "Supabase OAuth sessions";

    const v: ResumeVersion = {
      id,
      resumeId: resumes[2].id,
      versionNumber: `V${ver}`,
      fileName: `Alex_Morgan_FullStack_V${ver.replace('.', '_')}.pdf`,
      storageUrl: `/uploads/mock-general-${i}.pdf`,
      notes: `Full Stack version V${ver}`,
      tags: "Full Stack, Hybrid, SQL",
      comparisonAddedSkills: addedSkills,
      comparisonRemovedSkills: "",
      comparisonUpdatedProjects: "Built multi-container tracking app",
      createdAt: new Date(new Date(resumes[2].createdAt).getTime() + i * 15 * 24 * 60 * 60 * 1000).toISOString()
    };
    versions.push(v);
    resumes[2].versions.unshift(v); // newest first
  }

  // 3. Cover Letters
  const coverLetters: CoverLetter[] = [
    {
      id: generateUUID(),
      resumeVersionId: resumes[0].versions[0].id,
      resumeVersionNumber: resumes[0].versions[0].versionNumber,
      title: "Stripe Backend Application",
      company: "Stripe",
      role: "Senior Backend Developer",
      content: "Dear Stripe Hiring Team,\n\nI am thrilled to apply for the Backend Engineer position at Stripe. I have been following Stripe's API architectures, and my background in Java and Spring Boot fits...",
      notes: "Focus on distributed systems and financial ledgers security.",
      createdAt: getDaysAgo(15),
      updatedAt: getDaysAgo(15)
    },
    {
      id: generateUUID(),
      resumeVersionId: resumes[1].versions[0].id,
      resumeVersionNumber: resumes[1].versions[0].versionNumber,
      title: "Linear Frontend Role",
      company: "Linear",
      role: "Product Frontend Engineer",
      content: "Dear Linear Team,\n\nI admire Linear's devotion to speed, keyboard navigation, and aesthetics. As a frontend engineer with deep Next.js experience...",
      notes: "Emphasize Framer Motion animations and Next.js static optimizations.",
      createdAt: getDaysAgo(20),
      updatedAt: getDaysAgo(20)
    }
  ];

  // 4. Create 100 Applications spanning from 6 months ago to the present
  const companies = ["Google", "Stripe", "Linear", "Vercel", "GitHub", "Microsoft", "Amazon", "Netflix", "Meta", "Slack",
                        "Uber", "Airbnb", "Snowflake", "Datadog", "Cloudflare", "Figma", "Canva", "Atlassian", "Zoom", "Coinbase",
                        "Shopify", "HubSpot", "Salesforce", "DocuSign", "Reddit", "Pinterest", "Spotify", "TikTok", "Adobe", "Apple"];
  const roles = ["Software Engineer", "Backend Developer", "Frontend Engineer", "Full Stack Developer", "Intern Developer", "Cloud Engineer"];
  const locations = ["San Francisco, CA (Hybrid)", "New York, NY (Onsite)", "Remote (USA)", "Austin, TX (Hybrid)", "Seattle, WA (Onsite)"];
  const salaries = ["$120,000 - $140,000", "$150,000 - $180,000", "$90,000 - $110,000", "$160,000 - $200,000", "$130,000 - $150,000"];

  const applications: Application[] = [];
  
  // High quality pseudo-random number generator
  let seed = 42;
  function random(): number {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  for (let i = 0; i < 100; i++) {
    const company = companies[Math.floor(random() * companies.length)];
    const role = roles[Math.floor(random() * roles.length)];
    const loc = locations[Math.floor(random() * locations.length)];
    const salary = salaries[Math.floor(random() * salaries.length)];
    
    const daysAgo = Math.floor(random() * 180);
    const appDate = getDaysAgo(daysAgo);

    let status = "APPLIED";
    if (daysAgo > 120) {
      status = random() > 0.85 ? "ACCEPTED" : "REJECTED";
    } else if (daysAgo > 60) {
      status = random() > 0.6 ? "REJECTED" : (random() > 0.7 ? "OFFER_RECEIVED" : "HR_INTERVIEW");
    } else if (daysAgo > 15) {
      status = random() > 0.5 ? "TECHNICAL_INTERVIEW" : (random() > 0.4 ? "ONLINE_TEST" : "ASSESSMENT");
    } else {
      status = "APPLIED";
    }

    const linkedVer = versions[Math.floor(random() * versions.length)];
    
    let linkedCl: CoverLetter | undefined = undefined;
    if (company === "Stripe") {
      linkedCl = coverLetters[0];
    } else if (company === "Linear") {
      linkedCl = coverLetters[1];
    }

    applications.push({
      id: generateUUID(),
      resumeVersionId: linkedVer.id,
      resumeVersionNumber: linkedVer.versionNumber,
      resumeTitle: linkedVer.resumeId === resumes[0].id ? resumes[0].title : (linkedVer.resumeId === resumes[1].id ? resumes[1].title : resumes[2].title),
      coverLetterId: linkedCl?.id,
      coverLetterTitle: linkedCl?.title,
      companyName: company,
      role,
      location: loc,
      status,
      salaryRange: salary,
      applicationLink: `https://${company.toLowerCase()}.com/careers`,
      applicationDate: appDate,
      notes: `Applied through referral. Resume version used: ${linkedVer.versionNumber}`,
      createdAt: appDate,
      updatedAt: appDate
    });
  }

  // 5. Create 15 Interviews (upcoming/completed/cancelled)
  const interviews: Interview[] = [];
  const interviewApps = applications.filter(a => ["TECHNICAL_INTERVIEW", "HR_INTERVIEW", "OFFER_RECEIVED", "ACCEPTED"].includes(a.status)).slice(0, 15);
  
  const interviewTypes = ["Technical Screen", "System Design", "Coding Live", "Behavioral (HR)", "Manager Round"];
  const interviewers = ["Sarah Jenkins", "David Miller", "Jane Doe", "Kenji Sato"];

  for (let i = 0; i < interviewApps.length; i++) {
    const app = interviewApps[i];
    let intDate = "";
    let status = "COMPLETED";

    if (i < 5) {
      intDate = getDaysInFuture(i + 2); // 2-6 days in future
      status = "UPCOMING";
      app.status = i % 2 === 0 ? "TECHNICAL_INTERVIEW" : "HR_INTERVIEW";
    } else if (i < 13) {
      intDate = getDaysAgo(i * 3 + 4);
      status = "COMPLETED";
    } else {
      intDate = getDaysAgo(i * 4 + 2);
      status = "CANCELLED";
    }

    interviews.push({
      id: generateUUID(),
      applicationId: app.id,
      companyName: app.companyName,
      role: app.role,
      interviewType: interviewTypes[i % interviewTypes.length],
      interviewDate: intDate,
      interviewTime: `${10 + (i % 5)}:00`,
      roundNumber: (i % 3) + 1,
      interviewer: interviewers[i % interviewers.length],
      status,
      notes: "Focus on distributed scalability, database indexes, and behavioral traits."
    });
  }

  // 6. Offers
  const offers: Offer[] = [];
  const offerApps = applications.filter(a => a.status === "OFFER_RECEIVED").slice(0, 3);
  
  // Set first to ACCEPTED, rest to PENDING
  if (offerApps.length > 0) offerApps[0].status = "ACCEPTED";
  
  const ctcs = [145000, 165000, 155000];
  const bases = [130000, 145000, 140000];
  const bonuses = [15000, 20000, 15000];
  const workModes = ["REMOTE", "HYBRID", "ONSITE"];
  const benefits = [
    "Full health benefits, 4% 401k match, stock options $50k/yr, unlimited PTO",
    "Premium Medical, stock options $60k/yr, gym allowance, free lunches",
    "Standard Medical, 4% match, $10k sign-on bonus, 20 days PTO"
  ];

  for (let i = 0; i < offerApps.length; i++) {
    const app = offerApps[i];
    offers.push({
      id: generateUUID(),
      applicationId: app.id,
      companyName: app.companyName,
      role: app.role,
      ctc: ctcs[i],
      baseSalary: bases[i],
      bonus: bonuses[i],
      location: app.location,
      workMode: workModes[i],
      joiningDate: getDaysInFuture(30 + i * 10),
      benefits: benefits[i],
      status: i === 0 ? "ACCEPTED" : "PENDING"
    });
  }

  // 7. Reminders
  const reminders: Reminder[] = interviews.filter(i => i.status === "UPCOMING").map(i => ({
    id: generateUUID(),
    title: `Interview with ${i.companyName}`,
    description: `Prepare for your ${i.interviewType} round at ${i.interviewTime}`,
    reminderDate: `${i.interviewDate}T${i.interviewTime}:00`,
    type: "INTERVIEW",
    relatedId: i.applicationId,
    status: "PENDING"
  }));

  // 8. Notifications
  const notifications: Notification[] = [
    {
      id: generateUUID(),
      message: `Upcoming interview with ${interviews[0].companyName} on ${interviews[0].interviewDate}`,
      type: "INTERVIEW_ALERT",
      relatedId: interviews[0].applicationId,
      isRead: false,
      createdAt: new Date().toISOString()
    },
    {
      id: generateUUID(),
      message: `Offer received from ${offers[0]?.companyName || 'Stripe'} for $${offers[0]?.ctc?.toLocaleString() || '145,000'} LPA`,
      type: "OFFER_ALERT",
      relatedId: offers[0]?.applicationId,
      isRead: false,
      createdAt: getDaysAgo(1) + "T10:00:00Z"
    },
    {
      id: generateUUID(),
      message: "Version V1.8 of Backend Engineering Resume was successfully uploaded.",
      type: "DEADLINE_ALERT",
      isRead: true,
      createdAt: getDaysAgo(5) + "T14:30:00Z"
    }
  ];

  return {
    user,
    resumes,
    applications,
    interviews,
    offers,
    coverLetters,
    reminders,
    notifications
  };
}
