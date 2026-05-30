'use client';

import React, { useState, useEffect } from 'react';
import { applicationApi, resumeApi, coverLetterApi } from '@/lib/api';
import { 
  Search, 
  Tag, 
  MapPin, 
  DollarSign, 
  ExternalLink, 
  Plus, 
  X, 
  ArrowLeftRight, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  ChevronLeft,
  Loader2,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const COLUMNS = [
  { id: 'APPLIED', title: 'Applied', color: 'border-zinc-800 bg-zinc-950/20 text-zinc-400' },
  { id: 'ASSESSMENT', title: 'Assessment', color: 'border-indigo-950 bg-indigo-950/5 text-indigo-400' },
  { id: 'ONLINE_TEST', title: 'Online Test', color: 'border-blue-950 bg-blue-950/5 text-blue-400' },
  { id: 'TECHNICAL_INTERVIEW', title: 'Tech Interview', color: 'border-purple-950 bg-purple-950/5 text-purple-400' },
  { id: 'HR_INTERVIEW', title: 'HR Interview', color: 'border-pink-950 bg-pink-950/5 text-pink-400' },
  { id: 'OFFER_RECEIVED', title: 'Offer Received', color: 'border-emerald-950 bg-emerald-950/5 text-emerald-400' },
  { id: 'ACCEPTED', title: 'Accepted', color: 'border-teal-950 bg-teal-950/5 text-teal-400' },
  { id: 'REJECTED', title: 'Rejected', color: 'border-red-950 bg-red-950/5 text-red-400' }
];

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Resumes list for filter
  const [resumesList, setResumesList] = useState<any[]>([]);
  const [selectedResumeFilter, setSelectedResumeFilter] = useState<string>('');

  // Editing state
  const [editApp, setEditApp] = useState<any>(null);
  const [resumesDropdown, setResumesDropdown] = useState<any[]>([]);
  const [clDropdown, setClDropdown] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [res, resumeRes, clRes] = await Promise.all([
        applicationApi.getAll(),
        resumeApi.getAll(),
        coverLetterApi.getAll()
      ]);
      setApps(res.data);
      setResumesList(resumeRes.data);
      setClDropdown(clRes.data);
      
      // Flatten versions for select dropdown
      const versions = resumeRes.data.flatMap((r: any) => 
        (r.versions || []).map((v: any) => ({
          id: v.id,
          label: `${r.title} (${v.versionNumber})`
        }))
      );
      setResumesDropdown(versions);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleMoveStatus = async (id: string, currentStatus: string, direction: 'left' | 'right') => {
    const statusOrder = COLUMNS.map(c => c.id);
    const currIndex = statusOrder.indexOf(currentStatus);
    let nextIndex = currIndex + (direction === 'left' ? -1 : 1);
    
    if (nextIndex >= 0 && nextIndex < statusOrder.length) {
      const nextStatus = statusOrder[nextIndex];
      try {
        // Optimistic UI Update
        setApps(prev => prev.map(a => a.id === id ? { ...a, status: nextStatus } : a));
        await applicationApi.updateStatus(id, nextStatus);
      } catch (err) {
        console.error(err);
        loadData();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this job application?")) {
      try {
        setApps(prev => prev.filter(a => a.id !== id));
        await applicationApi.delete(id);
      } catch (err) {
        console.error(err);
        loadData();
      }
    }
  };

  const handleUpdateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editApp) return;
    setSubmitting(true);
    try {
      await applicationApi.update(editApp.id, {
        companyName: editApp.companyName,
        role: editApp.role,
        location: editApp.location,
        salaryRange: editApp.salaryRange,
        applicationLink: editApp.applicationLink,
        applicationDate: editApp.applicationDate,
        resumeVersionId: editApp.resumeVersionId || undefined,
        coverLetterId: editApp.coverLetterId || undefined,
        notes: editApp.notes,
        status: editApp.status
      });
      setEditApp(null);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter applications
  const filteredApps = apps.filter(app => {
    const matchesSearch = app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.role.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesResume = !selectedResumeFilter || app.resumeVersionId === selectedResumeFilter;
    
    return matchesSearch && matchesResume;
  });

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-100">Job Pipeline</h2>
        <p className="text-zinc-400 text-xs">Visualize your job search process and update milestones.</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between border-b border-zinc-900/60 pb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 text-zinc-500" size={16} />
          <input
            type="text"
            placeholder="Search company or position..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 transition-all text-zinc-100"
          />
        </div>

        <div className="flex items-center gap-2">
          <Layers size={14} className="text-indigo-400" />
          <select
            value={selectedResumeFilter}
            onChange={(e) => setSelectedResumeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none text-zinc-300"
          >
            <option value="">Filter by Resume Version...</option>
            {resumesDropdown.map(item => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex gap-4 overflow-x-auto pb-4 items-start select-none h-[68vh]">
        {COLUMNS.map(col => {
          const colApps = filteredApps.filter(a => a.status === col.id);
          return (
            <div 
              key={col.id} 
              className={`flex-shrink-0 w-80 rounded-2xl border p-4 flex flex-col max-h-full ${col.color}`}
            >
              {/* Column Header */}
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-900/50">
                <span className="font-bold text-xs uppercase tracking-wider text-zinc-300">{col.title}</span>
                <span className="text-[10px] bg-zinc-900 px-2 py-0.5 rounded-full font-bold text-zinc-500">
                  {colApps.length}
                </span>
              </div>

              {/* Column Cards Wrapper */}
              <div className="space-y-3 overflow-y-auto pr-1 flex-1 min-h-[100px]">
                {colApps.length === 0 ? (
                  <div className="text-center py-8 text-[10px] text-zinc-600 border border-dashed border-zinc-900 rounded-xl">
                    No jobs here
                  </div>
                ) : (
                  colApps.map((app, idx) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={app.id}
                      className="p-4 bg-zinc-950 border border-zinc-900/80 rounded-xl hover:border-zinc-800 transition-all flex flex-col justify-between gap-3 relative group"
                    >
                      {/* Upper section */}
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-xs text-zinc-200 truncate max-w-[180px]">{app.companyName}</h4>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setEditApp(app)}
                              className="text-zinc-500 hover:text-indigo-400 p-0.5"
                            >
                              <Edit3 size={11} />
                            </button>
                            <button
                              onClick={() => handleDelete(app.id)}
                              className="text-zinc-500 hover:text-red-400 p-0.5"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-0.5 truncate">{app.role}</p>
                      </div>

                      {/* Info lines */}
                      <div className="space-y-1 text-[9px] text-zinc-500">
                        {app.location && (
                          <div className="flex items-center gap-1">
                            <MapPin size={10} className="text-zinc-600" />
                            <span className="truncate">{app.location}</span>
                          </div>
                        )}
                        {app.salaryRange && (
                          <div className="flex items-center gap-1">
                            <DollarSign size={10} className="text-emerald-500" />
                            <span>{app.salaryRange}</span>
                          </div>
                        )}
                        {app.resumeVersionNumber && (
                          <div className="flex items-center gap-1">
                            <Layers size={10} className="text-indigo-400" />
                            <span className="truncate text-zinc-400">{app.resumeTitle} ({app.resumeVersionNumber})</span>
                          </div>
                        )}
                      </div>

                      {/* Footer bar */}
                      <div className="flex items-center justify-between border-t border-zinc-900/50 pt-2">
                        <span className="text-[8px] font-semibold text-zinc-600 flex items-center gap-1">
                          <Calendar size={9} />
                          {new Date(app.applicationDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                        
                        {/* Control navigation buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveStatus(app.id, col.id, 'left')}
                            className="p-1 hover:bg-zinc-900 rounded text-zinc-500 hover:text-zinc-300 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                            disabled={idx === 0 && col.id === COLUMNS[0].id}
                          >
                            <ChevronLeft size={12} />
                          </button>
                          <button
                            onClick={() => handleMoveStatus(app.id, col.id, 'right')}
                            className="p-1 hover:bg-zinc-900 rounded text-zinc-500 hover:text-zinc-300 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                            disabled={col.id === COLUMNS[COLUMNS.length - 1].id}
                          >
                            <ChevronRight size={12} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Application Modal */}
      <AnimatePresence>
        {editApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditApp(null)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-lg relative z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Edit Job Application</h3>
                <button onClick={() => setEditApp(null)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleUpdateApp} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Company</label>
                    <input
                      type="text"
                      required
                      value={editApp.companyName}
                      onChange={(e) => setEditApp({ ...editApp, companyName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Role</label>
                    <input
                      type="text"
                      required
                      value={editApp.role}
                      onChange={(e) => setEditApp({ ...editApp, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Location</label>
                    <input
                      type="text"
                      value={editApp.location}
                      onChange={(e) => setEditApp({ ...editApp, location: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Salary Range</label>
                    <input
                      type="text"
                      value={editApp.salaryRange}
                      onChange={(e) => setEditApp({ ...editApp, salaryRange: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Link</label>
                    <input
                      type="text"
                      value={editApp.applicationLink}
                      onChange={(e) => setEditApp({ ...editApp, applicationLink: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Date</label>
                    <input
                      type="date"
                      required
                      value={editApp.applicationDate}
                      onChange={(e) => setEditApp({ ...editApp, applicationDate: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Resume Used</label>
                    <select
                      value={editApp.resumeVersionId || ''}
                      onChange={(e) => setEditApp({ ...editApp, resumeVersionId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="">Select Resume Version...</option>
                      {resumesDropdown.map(item => (
                        <option key={item.id} value={item.id}>{item.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Cover Letter Attached</label>
                    <select
                      value={editApp.coverLetterId || ''}
                      onChange={(e) => setEditApp({ ...editApp, coverLetterId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    >
                      <option value="">Select Cover Letter...</option>
                      {clDropdown.map(cl => (
                        <option key={cl.id} value={cl.id}>{cl.title}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Notes</label>
                  <textarea
                    value={editApp.notes}
                    onChange={(e) => setEditApp({ ...editApp, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" size={14} /> : 'Save Changes'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
