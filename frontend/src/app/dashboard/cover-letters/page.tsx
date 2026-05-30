'use client';

import React, { useState, useEffect } from 'react';
import { coverLetterApi, resumeApi } from '@/lib/api';
import { 
  FileText, 
  Plus, 
  X, 
  Edit3, 
  Trash2, 
  Eye, 
  Loader2,
  Calendar,
  Building,
  Briefcase,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CoverLettersPage() {
  const [clList, setClList] = useState<any[]>([]);
  const [resumesList, setResumesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [previewLetter, setPreviewLetter] = useState<any>(null);
  const [editLetter, setEditLetter] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [resumeVerId, setResumeVerId] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [content, setContent] = useState('');
  const [notes, setNotes] = useState('');

  async function loadData() {
    try {
      const [clRes, resumeRes] = await Promise.all([
        coverLetterApi.getAll(),
        resumeApi.getAll()
      ]);
      setClList(clRes.data);
      // Flatten versions for select dropdown
      const versions = resumeRes.data.flatMap((r: any) => 
        (r.versions || []).map((v: any) => ({
          id: v.id,
          label: `${r.title} (${v.versionNumber})`
        }))
      );
      setResumesList(versions);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !company || !role || !content) return;
    setSubmitting(true);
    try {
      await coverLetterApi.create({
        resumeVersionId: resumeVerId || undefined,
        title,
        company,
        role,
        content,
        notes
      });
      setCreateOpen(false);
      setTitle('');
      setCompany('');
      setRole('');
      setContent('');
      setNotes('');
      setResumeVerId('');
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLetter) return;
    setSubmitting(true);
    try {
      await coverLetterApi.update(editLetter.id, {
        resumeVersionId: editLetter.resumeVersionId || undefined,
        title: editLetter.title,
        company: editLetter.company,
        role: editLetter.role,
        content: editLetter.content,
        notes: editLetter.notes
      });
      setEditLetter(null);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this cover letter?")) {
      try {
        setClList(prev => prev.filter(c => c.id !== id));
        await coverLetterApi.delete(id);
      } catch (err) {
        console.error(err);
        loadData();
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-100">Cover Letters</h2>
          <p className="text-zinc-400 text-xs mt-0.5">Draft and customize tailored cover letters mapped to specific resume versions.</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors cursor-pointer"
        >
          <Plus size={14} />
          Create Letter
        </button>
      </div>

      {clList.length === 0 ? (
        <div className="glass-card p-16 rounded-2xl text-center flex flex-col items-center justify-center max-w-md mx-auto">
          <FileText size={36} className="text-zinc-600 mb-4 opacity-50" />
          <h3 className="font-semibold text-zinc-300 text-sm">No Cover Letters Drafted</h3>
          <p className="text-zinc-500 text-xs mt-2 leading-relaxed">
            Create a beautifully structured cover letter to accompany your applications and stand out to hiring pipelines.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {clList.map(cl => (
            <div key={cl.id} className="glass-card p-6 rounded-2xl flex flex-col justify-between h-56 relative group">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-400">
                    Drafted Letter
                  </span>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditLetter(cl)}
                      className="text-zinc-500 hover:text-indigo-400 p-0.5"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      onClick={() => handleDelete(cl.id)}
                      className="text-zinc-500 hover:text-red-400 p-0.5"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-sm text-zinc-100 group-hover:text-indigo-400 transition-colors truncate">
                  {cl.title}
                </h3>
                
                <div className="space-y-1 mt-3 text-[10px] text-zinc-500">
                  <div className="flex items-center gap-1.5">
                    <Building size={11} />
                    <span>Company: <strong className="text-zinc-300">{cl.company}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Briefcase size={11} />
                    <span>Role: <strong className="text-zinc-300">{cl.role}</strong></span>
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-3 mt-4 flex justify-between items-center">
                <span className="text-[8px] font-semibold text-zinc-600 flex items-center gap-1">
                  <Calendar size={10} />
                  {new Date(cl.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
                
                <button
                  onClick={() => setPreviewLetter(cl)}
                  className="inline-flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold py-1.5 px-3 rounded-xl border border-zinc-800 transition-all cursor-pointer"
                >
                  <Eye size={12} />
                  Preview
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setCreateOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-xl relative z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Create Cover Letter</h3>
                <button onClick={() => setCreateOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Document Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Stripe Backend Application"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Target Company</label>
                    <input
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Stripe"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Target Role</label>
                    <input
                      type="text"
                      required
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Backend Developer"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Link to Resume Version</label>
                  <select
                    value={resumeVerId}
                    onChange={(e) => setResumeVerId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 text-zinc-300"
                  >
                    <option value="">Select Version...</option>
                    {resumesList.map(r => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Cover Letter Content</label>
                  <textarea
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Dear Stripe Hiring Team, I am thrilled to apply..."
                    rows={8}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 resize-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Focus on distributed databases and cloud services."
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" size={14} /> : 'Save Cover Letter'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editLetter && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditLetter(null)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-xl relative z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Edit Cover Letter</h3>
                <button onClick={() => setEditLetter(null)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Title</label>
                  <input
                    type="text"
                    required
                    value={editLetter.title}
                    onChange={(e) => setEditLetter({ ...editLetter, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Company</label>
                    <input
                      type="text"
                      required
                      value={editLetter.company}
                      onChange={(e) => setEditLetter({ ...editLetter, company: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Role</label>
                    <input
                      type="text"
                      required
                      value={editLetter.role}
                      onChange={(e) => setEditLetter({ ...editLetter, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Resume Link</label>
                  <select
                    value={editLetter.resumeVersionId || ''}
                    onChange={(e) => setEditLetter({ ...editLetter, resumeVersionId: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 text-zinc-300"
                  >
                    <option value="">Select Version...</option>
                    {resumesList.map(r => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Content</label>
                  <textarea
                    required
                    value={editLetter.content}
                    onChange={(e) => setEditLetter({ ...editLetter, content: e.target.value })}
                    rows={8}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 resize-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Notes</label>
                  <input
                    type="text"
                    value={editLetter.notes}
                    onChange={(e) => setEditLetter({ ...editLetter, notes: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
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

      {/* Document Preview Modal */}
      <AnimatePresence>
        {previewLetter && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setPreviewLetter(null)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white text-zinc-900 p-8 md:p-12 rounded-2xl w-full max-w-2xl relative z-10 max-h-[85vh] overflow-y-auto shadow-2xl font-serif"
            >
              <button 
                onClick={() => setPreviewLetter(null)} 
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 transition-colors font-sans cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* Premium Document Styled Layout */}
              <div className="space-y-8">
                <div className="border-b-2 border-zinc-800 pb-6 flex justify-between items-end">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-zinc-800 font-sans">Alex Morgan</h2>
                    <p className="text-[11px] text-zinc-500 font-sans mt-1">alex.morgan@test.com | (555) 019-2834</p>
                  </div>
                  <span className="text-xs text-zinc-400 font-sans">
                    {new Date(previewLetter.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>

                <div className="space-y-1 text-xs font-sans text-zinc-600">
                  <p className="font-bold text-zinc-800">To the Hiring Committee,</p>
                  <p>{previewLetter.company}</p>
                  <p>Subject: Application for {previewLetter.role}</p>
                </div>

                <div className="text-xs leading-relaxed whitespace-pre-line text-zinc-700 min-h-[250px]">
                  {previewLetter.content}
                </div>

                <div className="pt-6 border-t border-zinc-100 text-xs font-sans text-zinc-500 flex justify-between items-center">
                  <div>
                    <p>Sincerely,</p>
                    <p className="font-bold text-zinc-800 mt-2 font-serif text-sm">Alex Morgan</p>
                  </div>
                  {previewLetter.resumeVersionNumber && (
                    <span className="inline-flex items-center gap-1 text-[9px] bg-zinc-100 border border-zinc-200 text-zinc-600 px-2 py-0.5 rounded font-sans font-semibold">
                      <Layers size={9} />
                      Mapped to Resume {previewLetter.resumeVersionNumber}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
