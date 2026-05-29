'use client';

import React, { useState, useEffect } from 'react';
import { analyticsApi, resumeApi, applicationApi, coverLetterApi, interviewApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Upload, 
  FilePlus, 
  Layers, 
  Kanban, 
  Calendar, 
  TrendingUp, 
  Percent, 
  Clock, 
  X,
  ChevronRight,
  TrendingDown,
  Loader2,
  CalendarDays
} from 'lucide-react';
import Link from 'next/link';

// Dynamic import for Recharts to prevent Next.js SSR hydration mismatch
import dynamic from 'next/dynamic';
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false });
const AreaChart = dynamic(() => import('recharts').then(m => m.AreaChart), { ssr: false });
const Area = dynamic(() => import('recharts').then(m => m.Area), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false });
const BarChart = dynamic(() => import('recharts').then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(m => m.Bar), { ssr: false });
const PieChart = dynamic(() => import('recharts').then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(m => m.Cell), { ssr: false });

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'];

// Countdown timer component
function InterviewCountdown({ date, time }: { date: string; time: string }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    function calculateTime() {
      const difference = +new Date(`${date}T${time}:00`) - +new Date();
      if (difference <= 0) {
        setTimeLeft('Started');
        return;
      }
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      
      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h left`);
      } else {
        const mins = Math.floor((difference / 1000 / 60) % 60);
        setTimeLeft(`${hours}h ${mins}m left`);
      }
    }
    calculateTime();
    const interval = setInterval(calculateTime, 60000);
    return () => clearInterval(interval);
  }, [date, time]);

  return (
    <span className="text-[10px] font-bold bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full">
      {timeLeft}
    </span>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [uploadResumeOpen, setUploadResumeOpen] = useState(false);
  const [addAppOpen, setAddAppOpen] = useState(false);
  const [addVersionOpen, setAddVersionOpen] = useState(false);

  // Resume lists for version dropdown
  const [resumesList, setResumesList] = useState<any[]>([]);
  const [coverLettersList, setCoverLettersList] = useState<any[]>([]);
  const [interviewsList, setInterviewsList] = useState<any[]>([]);

  // Form Fields
  const [newResumeTitle, setNewResumeTitle] = useState('');
  const [newResumeDesc, setNewResumeDesc] = useState('');
  const [newResumeTags, setNewResumeTags] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [newAppCompany, setNewAppCompany] = useState('');
  const [newAppRole, setNewAppRole] = useState('');
  const [newAppLoc, setNewAppLoc] = useState('');
  const [newAppSalary, setNewAppSalary] = useState('');
  const [newAppLink, setNewAppLink] = useState('');
  const [newAppDate, setNewAppDate] = useState(new Date().toISOString().split('T')[0]);
  const [newAppResumeVer, setNewAppResumeVer] = useState('');
  const [newAppCl, setNewAppCl] = useState('');
  const [newAppNotes, setNewAppNotes] = useState('');

  const [versionResumeId, setVersionResumeId] = useState('');
  const [versionNumber, setVersionNumber] = useState('V1.1');
  const [versionNotes, setVersionNotes] = useState('');
  const [versionTags, setVersionTags] = useState('');
  const [versionAddedSkills, setVersionAddedSkills] = useState('');
  const [versionRemovedSkills, setVersionRemovedSkills] = useState('');
  const [versionUpdatedProjects, setVersionUpdatedProjects] = useState('');

  const [formSubmitting, setFormSubmitting] = useState(false);

  async function loadData() {
    try {
      const [analyticsRes, resumeRes, clRes, intRes] = await Promise.all([
        analyticsApi.getSummary(),
        resumeApi.getAll(),
        coverLetterApi.getAll(),
        interviewApi.getAll()
      ]);
      setStats(analyticsRes.data);
      setResumesList(resumeRes.data);
      setCoverLettersList(clRes.data);
      setInterviewsList(intRes.data.filter((i: any) => i.status === 'UPCOMING').slice(0, 3));
    } catch (error) {
      console.error('Failed to load dashboard metrics', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResumeTitle || !resumeFile) return;
    setFormSubmitting(true);
    try {
      // 1. Create Resume parent
      const resumeRes = await resumeApi.create({
        title: newResumeTitle,
        description: newResumeDesc,
        tags: newResumeTags
      });
      // 2. Add V1.0 file
      const formData = new FormData();
      formData.append('versionNumber', 'V1.0');
      formData.append('file', resumeFile);
      formData.append('notes', 'Initial resume upload.');
      formData.append('tags', newResumeTags);
      formData.append('addedSkills', newResumeTags);
      
      await resumeApi.addVersion(resumeRes.data.id, formData);
      
      setUploadResumeOpen(false);
      setNewResumeTitle('');
      setNewResumeDesc('');
      setNewResumeTags('');
      setResumeFile(null);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppCompany || !newAppRole) return;
    setFormSubmitting(true);
    try {
      await applicationApi.create({
        companyName: newAppCompany,
        role: newAppRole,
        location: newAppLoc,
        salaryRange: newAppSalary,
        applicationLink: newAppLink,
        applicationDate: newAppDate,
        resumeVersionId: newAppResumeVer || undefined,
        coverLetterId: newAppCl || undefined,
        notes: newAppNotes,
        status: 'APPLIED'
      });
      setAddAppOpen(false);
      setNewAppCompany('');
      setNewAppRole('');
      setNewAppLoc('');
      setNewAppSalary('');
      setNewAppLink('');
      setNewAppNotes('');
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleCreateVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionResumeId || !versionNumber || !resumeFile) return;
    setFormSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('versionNumber', versionNumber);
      formData.append('file', resumeFile);
      formData.append('notes', versionNotes);
      formData.append('tags', versionTags);
      formData.append('addedSkills', versionAddedSkills);
      formData.append('removedSkills', versionRemovedSkills);
      formData.append('updatedProjects', versionUpdatedProjects);

      await resumeApi.addVersion(versionResumeId, formData);
      setAddVersionOpen(false);
      setVersionResumeId('');
      setVersionNumber('V1.1');
      setVersionNotes('');
      setVersionTags('');
      setVersionAddedSkills('');
      setVersionRemovedSkills('');
      setVersionUpdatedProjects('');
      setResumeFile(null);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setFormSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  const kpis = [
    { name: 'Total Resume Versions', value: stats.totalResumes, icon: Layers, color: 'text-indigo-400' },
    { name: 'Total Applications', value: stats.totalApplications, icon: Kanban, color: 'text-purple-400' },
    { name: 'Interviews Scheduled', value: stats.interviewsScheduled, icon: Calendar, color: 'text-pink-400' },
    { name: 'Offers Received', value: stats.offersReceived, icon: TrendingUp, color: 'text-emerald-400' },
    { name: 'Success Rate', value: `${stats.successRate.toFixed(1)}%`, icon: Percent, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
          <p className="text-zinc-400 text-sm">Visualize your application metrics and upcoming activities.</p>
        </div>
        
        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setUploadResumeOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-[0_4px_15px_rgba(99,102,241,0.2)] transition-colors cursor-pointer"
          >
            <Upload size={14} />
            Upload Resume
          </button>
          <button
            onClick={() => setAddAppOpen(true)}
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            <Plus size={14} />
            Add Application
          </button>
          <button
            onClick={() => setAddVersionOpen(true)}
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            <FilePlus size={14} />
            Create Version
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={kpi.name}
              className="glass-card p-5 rounded-2xl"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] uppercase font-semibold tracking-wider text-zinc-500">{kpi.name}</span>
                <Icon className={kpi.color} size={16} />
              </div>
              <h3 className="text-2xl font-bold tracking-tight">{kpi.value}</h3>
            </motion.div>
          );
        })}
      </div>

      {/* Main Charts & Widgets Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications per Month area chart */}
        <div className="glass-card p-6 rounded-2xl lg:col-span-2">
          <h3 className="font-semibold text-sm mb-6 text-zinc-300">Applications per Month</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.applicationsPerMonth} margin={{ left: -20, right: 10 }}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#3f3f46" fontSize={11} tickLine={false} />
                <YAxis stroke="#3f3f46" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '10px' }}
                  labelClassName="text-xs text-zinc-400 font-bold"
                  itemStyle={{ fontSize: '12px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming interviews countdowns */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-sm mb-6 text-zinc-300">Upcoming Interviews</h3>
            {interviewsList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-zinc-500">
                <CalendarDays size={32} className="mb-2 opacity-50" />
                <p className="text-xs">No upcoming interviews scheduled</p>
                <Link href="/dashboard/interviews" className="text-xs text-indigo-400 hover:text-indigo-300 mt-2 font-medium">Schedule one now</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {interviewsList.map((int: any) => (
                  <div key={int.id} className="p-3.5 bg-zinc-900/30 border border-zinc-800/50 rounded-xl flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200">{int.companyName}</h4>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{int.interviewType} | {int.interviewDate}</p>
                    </div>
                    <InterviewCountdown date={int.interviewDate} time={int.interviewTime} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <Link href="/dashboard/interviews" className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 mt-6 font-semibold border-t border-zinc-900 pt-4">
            View Interview Calendar
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {/* Grid: Resume Usage & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resume usage distribution pie chart */}
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="font-semibold text-sm mb-6 text-zinc-300">Resume Distribution</h3>
          {stats.resumeUsageDistribution.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-zinc-500">
              <Layers size={32} className="mb-2 opacity-50" />
              <p className="text-xs">No resume usage metrics recorded.</p>
            </div>
          ) : (
            <div className="h-56 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.resumeUsageDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="count"
                    nameKey="versionLabel"
                  >
                    {stats.resumeUsageDistribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '10px' }}
                    itemStyle={{ fontSize: '11px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-[42%] left-[38%] text-center pointer-events-none">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-semibold">Resumes</span>
                <span className="text-base font-bold text-zinc-200">{stats.totalResumes}</span>
              </div>
            </div>
          )}
        </div>

        {/* Recent Career Activity Timeline */}
        <div className="glass-card p-6 rounded-2xl lg:col-span-2">
          <h3 className="font-semibold text-sm mb-6 text-zinc-300">Recent Activity</h3>
          <div className="space-y-4">
            {stats.recentActivities.map((act: any) => (
              <div key={act.id} className="flex gap-4 items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-zinc-200 truncate">{act.title}</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5 truncate">{act.description}</p>
                </div>
                <span className="text-[9px] text-zinc-500 font-semibold">{act.timeAgo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* MODALS SECTION                                       */}
      {/* ---------------------------------------------------- */}
      <AnimatePresence>
        {/* 1. Upload Resume Modal */}
        {uploadResumeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setUploadResumeOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-md relative z-10"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Upload New Resume</h3>
                <button onClick={() => setUploadResumeOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateResume} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Resume Title</label>
                  <input
                    type="text"
                    required
                    value={newResumeTitle}
                    onChange={(e) => setNewResumeTitle(e.target.value)}
                    placeholder="e.g. Backend Developer Resume"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Description</label>
                  <input
                    type="text"
                    value={newResumeDesc}
                    onChange={(e) => setNewResumeDesc(e.target.value)}
                    placeholder="Tailored for Spring Boot and cloud positions."
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    value={newResumeTags}
                    onChange={(e) => setNewResumeTags(e.target.value)}
                    placeholder="e.g. Java, AWS, Backend"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Resume PDF Attachment</label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.docx"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600/10 file:text-indigo-400 hover:file:bg-indigo-600/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {formSubmitting ? <Loader2 className="animate-spin" size={14} /> : 'Upload Resume'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* 2. Add Job Application Modal */}
        {addAppOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setAddAppOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-lg relative z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Add Job Application</h3>
                <button onClick={() => setAddAppOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateApplication} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Company Name</label>
                    <input
                      type="text"
                      required
                      value={newAppCompany}
                      onChange={(e) => setNewAppCompany(e.target.value)}
                      placeholder="e.g. Stripe"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Role / Position</label>
                    <input
                      type="text"
                      required
                      value={newAppRole}
                      onChange={(e) => setNewAppRole(e.target.value)}
                      placeholder="e.g. Backend Developer"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Location</label>
                    <input
                      type="text"
                      value={newAppLoc}
                      onChange={(e) => setNewAppLoc(e.target.value)}
                      placeholder="e.g. San Francisco, CA"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Salary Range</label>
                    <input
                      type="text"
                      value={newAppSalary}
                      onChange={(e) => setNewAppSalary(e.target.value)}
                      placeholder="e.g. $120k - $150k"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Application Link</label>
                    <input
                      type="text"
                      value={newAppLink}
                      onChange={(e) => setNewAppLink(e.target.value)}
                      placeholder="https://company.com/careers"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Application Date</label>
                    <input
                      type="date"
                      required
                      value={newAppDate}
                      onChange={(e) => setNewAppDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Resume Version Used</label>
                    <select
                      value={newAppResumeVer}
                      onChange={(e) => setNewAppResumeVer(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="">Select version...</option>
                      {resumesList.flatMap(r => r.versions.map((v: any) => ({
                        id: v.id,
                        label: `${r.title} (${v.versionNumber})`
                      }))).map((item: any) => (
                        <option key={item.id} value={item.id}>{item.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Cover Letter Attached</label>
                    <select
                      value={newAppCl}
                      onChange={(e) => setNewAppCl(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="">Select letter...</option>
                      {coverLettersList.map((cl: any) => (
                        <option key={cl.id} value={cl.id}>{cl.title}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Application Notes</label>
                  <textarea
                    value={newAppNotes}
                    onChange={(e) => setNewAppNotes(e.target.value)}
                    placeholder="Referral code used or preparation materials links."
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {formSubmitting ? <Loader2 className="animate-spin" size={14} /> : 'Save Application'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* 3. Create Version Modal */}
        {addVersionOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setAddVersionOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-lg relative z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Create Resume Version</h3>
                <button onClick={() => setAddVersionOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateVersion} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Parent Resume</label>
                    <select
                      required
                      value={versionResumeId}
                      onChange={(e) => setVersionResumeId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="">Select Resume...</option>
                      {resumesList.map((r: any) => (
                        <option key={r.id} value={r.id}>{r.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Version Number</label>
                    <input
                      type="text"
                      required
                      value={versionNumber}
                      onChange={(e) => setVersionNumber(e.target.value)}
                      placeholder="e.g. V1.1"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Version Notes</label>
                  <input
                    type="text"
                    value={versionNotes}
                    onChange={(e) => setVersionNotes(e.target.value)}
                    placeholder="Iteration adding AWS and Kubernetes."
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    value={versionTags}
                    onChange={(e) => setVersionTags(e.target.value)}
                    placeholder="e.g. AWS, Kubernetes"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="border-t border-zinc-900 pt-4">
                  <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-3">Version Comparisons (Change Log)</span>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-emerald-400 uppercase block">Added Skills</label>
                      <input
                        type="text"
                        value={versionAddedSkills}
                        onChange={(e) => setVersionAddedSkills(e.target.value)}
                        placeholder="e.g. AWS S3, Kubernetes"
                        className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-red-400 uppercase block">Removed Skills</label>
                      <input
                        type="text"
                        value={versionRemovedSkills}
                        onChange={(e) => setVersionRemovedSkills(e.target.value)}
                        placeholder="e.g. Docker-compose"
                        className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-indigo-400 uppercase block">Updated Projects</label>
                      <input
                        type="text"
                        value={versionUpdatedProjects}
                        onChange={(e) => setVersionUpdatedProjects(e.target.value)}
                        placeholder="e.g. E-Commerce Backend Deployment"
                        className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1 pt-2">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Attachment (PDF/DOCX)</label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.docx"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600/10 file:text-indigo-400 hover:file:bg-indigo-600/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {formSubmitting ? <Loader2 className="animate-spin" size={14} /> : 'Save Version'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
