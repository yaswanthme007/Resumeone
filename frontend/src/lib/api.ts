import axios from 'axios';
import { generateSeedData, Resume, ResumeVersion, Application, Interview, Offer, CoverLetter, Reminder, Notification, User } from './mockData';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Toggle to force local simulation for standalone frontend running.
// Default to true so it works immediately without PostgreSQL running.
const USE_MOCK = true;

// Create Axios instance
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptor to append JWT token
if (typeof window !== 'undefined') {
  axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('resumeone_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
}

// ----------------------------------------------------
// LOCAL MOCK STATE SIMULATION
// ----------------------------------------------------
interface MockDB {
  user: User;
  resumes: Resume[];
  applications: Application[];
  interviews: Interview[];
  offers: Offer[];
  coverLetters: CoverLetter[];
  reminders: Reminder[];
  notifications: Notification[];
}

function getMockDB(): MockDB {
  if (typeof window === 'undefined') return {} as MockDB;
  
  let dbStr = localStorage.getItem('resumeone_db');
  if (!dbStr) {
    const seed = generateSeedData();
    localStorage.setItem('resumeone_db', JSON.stringify(seed));
    localStorage.setItem('resumeone_token', 'mock_jwt_token_alex_morgan');
    dbStr = JSON.stringify(seed);
  }
  return JSON.parse(dbStr);
}

function saveMockDB(db: MockDB) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('resumeone_db', JSON.stringify(db));
  }
}

// ----------------------------------------------------
// API METHODS (WITH DUAL-MODE SWITCH)
// ----------------------------------------------------

export const authApi = {
  login: async (credentials: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      if (credentials.email === 'test@resumeone.com' && credentials.password === 'Password123!') {
        localStorage.setItem('resumeone_token', 'mock_jwt_token_alex_morgan');
        return { data: { token: 'mock_jwt_token_alex_morgan', user: db.user } };
      }
      // Create user if not existing
      const newUser: User = {
        id: 'user-' + Math.random(),
        name: credentials.email.split('@')[0],
        email: credentials.email,
        college: 'N/A',
        graduationYear: 'N/A',
        targetRole: 'Software Engineer'
      };
      db.user = newUser;
      saveMockDB(db);
      localStorage.setItem('resumeone_token', 'mock_token_' + newUser.name);
      return { data: { token: 'mock_token_' + newUser.name, user: newUser } };
    }
    return axiosInstance.post('/auth/login', credentials);
  },
  
  register: async (data: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const user: User = {
        id: 'user-' + Math.random(),
        name: data.name,
        email: data.email,
        college: data.college || '',
        graduationYear: data.graduationYear || '',
        targetRole: data.targetRole || 'Software Engineer'
      };
      db.user = user;
      saveMockDB(db);
      localStorage.setItem('resumeone_token', 'mock_token_' + user.name);
      return { data: { token: 'mock_token_' + user.name, user } };
    }
    return axiosInstance.post('/auth/register', data);
  },
  
  getProfile: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.user };
    }
    return axiosInstance.get('/auth/profile');
  },
  
  updateProfile: async (profile: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.user = { ...db.user, ...profile };
      saveMockDB(db);
      return { data: db.user };
    }
    return axiosInstance.put('/auth/profile', profile);
  },
  
  changePassword: async (passwords: any) => {
    if (USE_MOCK) {
      return { data: { message: 'Password updated successfully (Mock)' } };
    }
    return axiosInstance.post('/auth/change-password', passwords);
  },

  forgotPassword: async (data: any) => {
    if (USE_MOCK) {
      return { data: { message: 'A password reset link was sent to your email (Mock).' } };
    }
    return axiosInstance.post('/auth/forgot-password', data);
  },
  
  resetPassword: async (data: any) => {
    if (USE_MOCK) {
      return { data: { message: 'Your password has been successfully reset (Mock).' } };
    }
    return axiosInstance.post('/auth/reset-password', data);
  }
};

export const resumeApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.resumes };
    }
    return axiosInstance.get('/resumes');
  },
  
  getById: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const resume = db.resumes.find(r => r.id === id);
      if (!resume) throw new Error('Resume not found');
      return { data: resume };
    }
    return axiosInstance.get(`/resumes/${id}`);
  },
  
  create: async (resume: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const newResume: Resume = {
        id: 'res-' + Math.random(),
        title: resume.title,
        description: resume.description,
        tags: resume.tags || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        versions: []
      };
      db.resumes.unshift(newResume);
      saveMockDB(db);
      return { data: newResume };
    }
    return axiosInstance.post('/resumes', resume);
  },
  
  addVersion: async (resumeId: string, versionData: FormData) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const resumeIndex = db.resumes.findIndex(r => r.id === resumeId);
      if (resumeIndex === -1) throw new Error('Resume not found');
      
      const file = versionData.get('file') as File;
      const verNumber = versionData.get('versionNumber') as string || 'V1.0';
      const notes = versionData.get('notes') as string || '';
      const tags = versionData.get('tags') as string || '';
      const added = versionData.get('addedSkills') as string || '';
      const removed = versionData.get('removedSkills') as string || '';
      const updated = versionData.get('updatedProjects') as string || '';

      const newVersion: ResumeVersion = {
        id: 'ver-' + Math.random(),
        resumeId,
        versionNumber: verNumber,
        fileName: file ? file.name : 'resume.pdf',
        storageUrl: '/uploads/mock-uploaded.pdf',
        notes,
        tags,
        comparisonAddedSkills: added,
        comparisonRemovedSkills: removed,
        comparisonUpdatedProjects: updated,
        createdAt: new Date().toISOString()
      };

      db.resumes[resumeIndex].versions.unshift(newVersion);
      db.resumes[resumeIndex].updatedAt = new Date().toISOString();
      
      // Append tags
      if (tags) {
        const oldTags = db.resumes[resumeIndex].tags;
        db.resumes[resumeIndex].tags = oldTags ? `${oldTags}, ${tags}` : tags;
      }
      
      saveMockDB(db);
      return { data: newVersion };
    }
    return axiosInstance.post(`/resumes/${resumeId}/versions`, versionData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  delete: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.resumes = db.resumes.filter(r => r.id !== id);
      saveMockDB(db);
      return { data: { message: 'Resume deleted (Mock)' } };
    }
    return axiosInstance.delete(`/resumes/${id}`);
  }
};

export const applicationApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.applications };
    }
    return axiosInstance.get('/applications');
  },
  
  getById: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const app = db.applications.find(a => a.id === id);
      return { data: app };
    }
    return axiosInstance.get(`/applications/${id}`);
  },
  
  create: async (app: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const linkedVersion = db.resumes.flatMap(r => r.versions).find(v => v.id === app.resumeVersionId);
      const linkedCl = db.coverLetters.find(c => c.id === app.coverLetterId);

      const newApp: Application = {
        id: 'app-' + Math.random(),
        companyName: app.companyName,
        role: app.role,
        location: app.location || '',
        status: app.status || 'APPLIED',
        salaryRange: app.salaryRange || '',
        applicationLink: app.applicationLink || '',
        applicationDate: app.applicationDate || new Date().toISOString().split('T')[0],
        notes: app.notes || '',
        resumeVersionId: app.resumeVersionId,
        resumeVersionNumber: linkedVersion?.versionNumber,
        resumeTitle: linkedVersion ? db.resumes.find(r => r.id === linkedVersion.resumeId)?.title : undefined,
        coverLetterId: app.coverLetterId,
        coverLetterTitle: linkedCl?.title,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      db.applications.unshift(newApp);
      saveMockDB(db);
      return { data: newApp };
    }
    return axiosInstance.post('/applications', app);
  },
  
  update: async (id: string, app: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.applications.findIndex(a => a.id === id);
      if (index === -1) throw new Error('App not found');

      const linkedVersion = db.resumes.flatMap(r => r.versions).find(v => v.id === app.resumeVersionId);
      const linkedCl = db.coverLetters.find(c => c.id === app.coverLetterId);

      db.applications[index] = {
        ...db.applications[index],
        ...app,
        resumeVersionNumber: linkedVersion?.versionNumber,
        resumeTitle: linkedVersion ? db.resumes.find(r => r.id === linkedVersion.resumeId)?.title : undefined,
        coverLetterTitle: linkedCl?.title,
        updatedAt: new Date().toISOString()
      };

      saveMockDB(db);
      return { data: db.applications[index] };
    }
    return axiosInstance.put(`/applications/${id}`, app);
  },
  
  updateStatus: async (id: string, status: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.applications.findIndex(a => a.id === id);
      if (index !== -1) {
        db.applications[index].status = status;
        db.applications[index].updatedAt = new Date().toISOString();
        
        // Auto offer creations if status triggers
        if (status === 'OFFER_RECEIVED' && !db.offers.some(o => o.applicationId === id)) {
          const app = db.applications[index];
          const newOffer: Offer = {
            id: 'off-' + Math.random(),
            applicationId: id,
            companyName: app.companyName,
            role: app.role,
            ctc: 120000,
            baseSalary: 100000,
            bonus: 10000,
            location: app.location,
            workMode: 'HYBRID',
            joiningDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            benefits: 'Standard health benefits (Auto-generated)',
            status: 'PENDING'
          };
          db.offers.push(newOffer);
        }
        
        saveMockDB(db);
      }
      return { data: db.applications[index] };
    }
    return axiosInstance.patch(`/applications/${id}/status`, { status });
  },
  
  delete: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.applications = db.applications.filter(a => a.id !== id);
      saveMockDB(db);
      return { data: { message: 'Application deleted (Mock)' } };
    }
    return axiosInstance.delete(`/applications/${id}`);
  }
};

export const interviewApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.interviews };
    }
    return axiosInstance.get('/interviews');
  },
  
  schedule: async (interview: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const app = db.applications.find(a => a.id === interview.applicationId);
      if (!app) throw new Error('App not found');

      const newInt: Interview = {
        id: 'int-' + Math.random(),
        applicationId: interview.applicationId,
        companyName: app.companyName,
        role: app.role,
        interviewType: interview.interviewType,
        interviewDate: interview.interviewDate,
        interviewTime: interview.interviewTime,
        roundNumber: Number(interview.roundNumber) || 1,
        interviewer: interview.interviewer || '',
        status: 'UPCOMING',
        notes: interview.notes || ''
      };

      db.interviews.unshift(newInt);
      
      // Auto add reminder and notification
      db.reminders.push({
        id: 'rem-' + Math.random(),
        title: `Interview with ${app.companyName}`,
        description: `Round ${newInt.roundNumber} - ${newInt.interviewType}`,
        reminderDate: `${newInt.interviewDate}T${newInt.interviewTime}:00`,
        type: 'INTERVIEW',
        relatedId: app.id,
        status: 'PENDING'
      });

      db.notifications.unshift({
        id: 'not-' + Math.random(),
        message: `New interview scheduled with ${app.companyName} on ${newInt.interviewDate}`,
        type: 'INTERVIEW_ALERT',
        relatedId: app.id,
        isRead: false,
        createdAt: new Date().toISOString()
      });

      saveMockDB(db);
      return { data: newInt };
    }
    return axiosInstance.post('/interviews', interview);
  },
  
  update: async (id: string, interview: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.interviews.findIndex(i => i.id === id);
      if (index === -1) throw new Error('Interview not found');
      db.interviews[index] = { ...db.interviews[index], ...interview };
      saveMockDB(db);
      return { data: db.interviews[index] };
    }
    return axiosInstance.put(`/interviews/${id}`, interview);
  },
  
  delete: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.interviews = db.interviews.filter(i => i.id !== id);
      saveMockDB(db);
      return { data: { message: 'Interview deleted (Mock)' } };
    }
    return axiosInstance.delete(`/interviews/${id}`);
  }
};

export const offerApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.offers };
    }
    return axiosInstance.get('/offers');
  },
  
  create: async (offer: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const app = db.applications.find(a => a.id === offer.applicationId);
      if (!app) throw new Error('App not found');

      const newOffer: Offer = {
        id: 'off-' + Math.random(),
        applicationId: offer.applicationId,
        companyName: app.companyName,
        role: app.role,
        ctc: Number(offer.ctc),
        baseSalary: Number(offer.baseSalary),
        bonus: Number(offer.bonus) || 0,
        location: offer.location || app.location,
        workMode: offer.workMode || 'HYBRID',
        joiningDate: offer.joiningDate,
        benefits: offer.benefits || '',
        status: offer.status || 'PENDING'
      };

      db.offers.push(newOffer);
      
      // Update application status
      app.status = 'OFFER_RECEIVED';

      db.notifications.unshift({
        id: 'not-' + Math.random(),
        message: `New offer received from ${app.companyName} for $${newOffer.ctc.toLocaleString()} LPA`,
        type: 'OFFER_ALERT',
        relatedId: app.id,
        isRead: false,
        createdAt: new Date().toISOString()
      });

      saveMockDB(db);
      return { data: newOffer };
    }
    return axiosInstance.post('/offers', offer);
  },
  
  update: async (id: string, offer: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.offers.findIndex(o => o.id === id);
      if (index === -1) throw new Error('Offer not found');
      
      db.offers[index] = { ...db.offers[index], ...offer };
      
      // If accepted, update app status and decline others
      if (offer.status === 'ACCEPTED') {
        const appIndex = db.applications.findIndex(a => a.id === db.offers[index].applicationId);
        if (appIndex !== -1) {
          db.applications[appIndex].status = 'ACCEPTED';
        }
        // decline other offers (mock system help)
        db.offers.forEach(o => {
          if (o.id !== id && o.status === 'ACCEPTED') {
            o.status = 'DECLINED';
          }
        });
      }

      saveMockDB(db);
      return { data: db.offers[index] };
    }
    return axiosInstance.put(`/offers/${id}`, offer);
  },
  
  delete: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.offers = db.offers.filter(o => o.id !== id);
      saveMockDB(db);
      return { data: { message: 'Offer deleted (Mock)' } };
    }
    return axiosInstance.delete(`/offers/${id}`);
  }
};

export const coverLetterApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.coverLetters };
    }
    return axiosInstance.get('/cover-letters');
  },
  
  create: async (cl: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const linkedVersion = db.resumes.flatMap(r => r.versions).find(v => v.id === cl.resumeVersionId);
      
      const newCl: CoverLetter = {
        id: 'cl-' + Math.random(),
        resumeVersionId: cl.resumeVersionId,
        resumeVersionNumber: linkedVersion?.versionNumber,
        title: cl.title,
        company: cl.company,
        role: cl.role,
        content: cl.content,
        notes: cl.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      db.coverLetters.unshift(newCl);
      saveMockDB(db);
      return { data: newCl };
    }
    return axiosInstance.post('/cover-letters', cl);
  },
  
  update: async (id: string, cl: any) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.coverLetters.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Cover letter not found');
      
      db.coverLetters[index] = {
        ...db.coverLetters[index],
        ...cl,
        updatedAt: new Date().toISOString()
      };
      
      saveMockDB(db);
      return { data: db.coverLetters[index] };
    }
    return axiosInstance.put(`/cover-letters/${id}`, cl);
  },
  
  delete: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.coverLetters = db.coverLetters.filter(c => c.id !== id);
      saveMockDB(db);
      return { data: { message: 'Cover letter deleted (Mock)' } };
    }
    return axiosInstance.delete(`/cover-letters/${id}`);
  }
};

export const reminderApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.reminders };
    }
    return axiosInstance.get('/reminders');
  },
  
  dismiss: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.reminders.findIndex(r => r.id === id);
      if (index !== -1) {
        db.reminders[index].status = 'DISMISSED';
        saveMockDB(db);
      }
      return { data: db.reminders[index] };
    }
    return axiosInstance.patch(`/reminders/${id}/dismiss`);
  },
  
  delete: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.reminders = db.reminders.filter(r => r.id !== id);
      saveMockDB(db);
      return { data: { message: 'Reminder deleted (Mock)' } };
    }
    return axiosInstance.delete(`/reminders/${id}`);
  }
};

export const notificationApi = {
  getAll: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      return { data: db.notifications };
    }
    return axiosInstance.get('/notifications');
  },
  
  getUnreadCount: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      const count = db.notifications.filter(n => !n.isRead).length;
      return { data: { unreadCount: count } };
    }
    return axiosInstance.get('/notifications/unread-count');
  },
  
  markRead: async (id: string) => {
    if (USE_MOCK) {
      const db = getMockDB();
      const index = db.notifications.findIndex(n => n.id === id);
      if (index !== -1) {
        db.notifications[index].isRead = true;
        saveMockDB(db);
      }
      return { data: db.notifications[index] };
    }
    return axiosInstance.patch(`/notifications/${id}/read`);
  },
  
  markAllRead: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      db.notifications.forEach(n => n.isRead = true);
      saveMockDB(db);
      return { data: { message: 'All notifications marked read' } };
    }
    return axiosInstance.patch('/notifications/read-all');
  }
};

export const analyticsApi = {
  getSummary: async () => {
    if (USE_MOCK) {
      const db = getMockDB();
      
      const totalResumes = db.resumes.flatMap(r => r.versions).length;
      const totalApplications = db.applications.length;
      
      const interviewsScheduled = db.interviews.filter(i => i.status === 'UPCOMING').length;
      const offersReceived = db.offers.length;
      
      const successRate = totalApplications > 0 ? (offersReceived / totalApplications) * 100 : 0.0;
      
      // Calculate Applications per Month (Jan - Jun)
      const monthlyData: { [key: string]: number } = {
        'Jan': 0, 'Feb': 0, 'Mar': 0, 'Apr': 0, 'May': 0, 'Jun': 0
      };
      
      db.applications.forEach(a => {
        const date = new Date(a.applicationDate);
        const monthLabel = date.toLocaleString('default', { month: 'short' });
        if (monthLabel in monthlyData) {
          monthlyData[monthLabel]++;
        }
      });
      
      const applicationsPerMonth = Object.entries(monthlyData).map(([month, count]) => ({
        month, count
      }));

      // Calculate Status Breakdown
      const statusCounts: { [key: string]: number } = {
        'Applied': 0, 'Assessment': 0, 'Online Test': 0, 'Technical Interview': 0,
        'HR Interview': 0, 'Rejected': 0, 'Offer Received': 0, 'Accepted': 0
      };
      
      db.applications.forEach(a => {
        let label = 'Applied';
        switch (a.status) {
          case 'APPLIED': label = 'Applied'; break;
          case 'ASSESSMENT': label = 'Assessment'; break;
          case 'ONLINE_TEST': label = 'Online Test'; break;
          case 'TECHNICAL_INTERVIEW': label = 'Technical Interview'; break;
          case 'HR_INTERVIEW': label = 'HR Interview'; break;
          case 'REJECTED': label = 'Rejected'; break;
          case 'OFFER_RECEIVED': label = 'Offer Received'; break;
          case 'ACCEPTED': label = 'Accepted'; break;
        }
        statusCounts[label]++;
      });
      
      const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
        status, count
      }));

      // Resume Distribution
      const resumeCounts: { [key: string]: number } = {};
      db.applications.forEach(a => {
        if (a.resumeVersionNumber && a.resumeTitle) {
          const label = `${a.resumeTitle} (${a.resumeVersionNumber})`;
          resumeCounts[label] = (resumeCounts[label] || 0) + 1;
        }
      });
      
      const resumeUsageDistribution = Object.entries(resumeCounts).map(([versionLabel, count]) => ({
        versionLabel, count
      })).slice(0, 5);

      // Recent Activity feed
      const recentActivities = [
        ...db.applications.slice(0, 3).map(a => ({
          id: `app-${a.id}`,
          type: 'APPLICATION',
          title: `Applied to ${a.companyName}`,
          description: `${a.role} | Status: ${a.status}`,
          timeAgo: 'Recently'
        })),
        ...db.interviews.filter(i => i.status === 'UPCOMING').slice(0, 2).map(i => ({
          id: `int-${i.id}`,
          type: 'INTERVIEW',
          title: `Interview scheduled with ${i.companyName}`,
          description: `Round ${i.roundNumber} - ${i.interviewType}`,
          timeAgo: `${i.interviewDate} at ${i.interviewTime}`
        }))
      ].sort(() => 0.5 - Math.random()).slice(0, 5);

      return {
        data: {
          totalResumes,
          totalApplications,
          interviewsScheduled,
          offersReceived,
          successRate,
          applicationsPerMonth,
          statusBreakdown,
          resumeUsageDistribution,
          recentActivities
        }
      };
    }
    return axiosInstance.get('/analytics');
  }
};
