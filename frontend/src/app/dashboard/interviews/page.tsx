'use client';

import React, { useState, useEffect } from 'react';
import { interviewApi, applicationApi } from '@/lib/api';
import { 
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  Plus, 
  X, 
  ChevronRight, 
  Loader2,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function CountdownClock({ date, time }: { date: string; time: string }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    function calculate() {
      const difference = +new Date(`${date}T${time}:00`) - +new Date();
      if (difference <= 0) {
        setTimeLeft('Happening now / Finished');
        return;
      }
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((difference / 1000 / 60) % 60);
      
      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${mins}m left`);
      } else {
        setTimeLeft(`${hours}h ${mins}m left`);
      }
    }
    calculate();
    const interval = setInterval(calculate, 60000);
    return () => clearInterval(interval);
  }, [date, time]);

  return (
    <span className="text-[10px] font-bold bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full animate-pulse">
      {timeLeft}
    </span>
  );
}

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form State
  const [selectedAppId, setSelectedAppId] = useState('');
  const [interviewType, setInterviewType] = useState('Technical Screen');
  const [interviewDate, setInterviewDate] = useState(new Date().toISOString().split('T')[0]);
  const [interviewTime, setInterviewTime] = useState('10:00');
  const [roundNumber, setRoundNumber] = useState('1');
  const [interviewer, setInterviewer] = useState('');
  const [notes, setNotes] = useState('');

  async function loadData() {
    try {
      const [intRes, appRes] = await Promise.all([
        interviewApi.getAll(),
        applicationApi.getAll()
      ]);
      setInterviews(intRes.data);
      // Filter applications so that we only schedule interviews for active ones
      setApps(appRes.data.filter((a: any) => !['REJECTED', 'ACCEPTED'].includes(a.status)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    const target = interviews.find(i => i.id === id);
    if (!target) return;
    try {
      setInterviews(prev => prev.map(i => i.id === id ? { ...i, status: newStatus } : i));
      await interviewApi.update(id, { ...target, status: newStatus });
    } catch (err) {
      console.error(err);
      loadData();
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId) return;
    setSubmitting(true);
    try {
      await interviewApi.schedule({
        applicationId: selectedAppId,
        interviewType,
        interviewDate,
        interviewTime,
        roundNumber,
        interviewer,
        notes
      });
      setScheduleOpen(false);
      setSelectedAppId('');
      setInterviewer('');
      setNotes('');
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  const upcomingInterviews = interviews.filter(i => i.status === 'UPCOMING');
  const pastInterviews = interviews.filter(i => i.status !== 'UPCOMING');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-100">Interview Manager</h2>
          <p className="text-zinc-400 text-xs mt-0.5">Manage upcoming hiring rounds and log interviewer feedback.</p>
        </div>
        <button
          onClick={() => setScheduleOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors cursor-pointer"
        >
          <Plus size={14} />
          Schedule Interview
        </button>
      </div>

      {/* Grid splits into upcoming and past interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Upcoming Interviews List */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-semibold text-sm text-zinc-300 flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Clock size={16} className="text-indigo-400" />
            Upcoming Live Rounds ({upcomingInterviews.length})
          </h3>

          {upcomingInterviews.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl text-center border-dashed border-zinc-900 flex flex-col items-center justify-center">
              <CalendarDays size={32} className="text-zinc-600 mb-3 opacity-50" />
              <p className="text-zinc-400 text-xs">No upcoming interviews scheduled</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingInterviews.map(int => (
                <div key={int.id} className="glass-card p-6 rounded-2xl relative overflow-hidden flex flex-col md:flex-row justify-between gap-4">
                  {/* Glow */}
                  <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-indigo-500/5 blur-[40px]" />
                  
                  <div className="space-y-3 flex-1">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] uppercase font-bold tracking-wider bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded">
                          Round {int.roundNumber} - {int.interviewType}
                        </span>
                        <CountdownClock date={int.interviewDate} time={int.interviewTime} />
                      </div>
                      <h4 className="text-base font-bold text-zinc-100 mt-2">{int.companyName}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">{int.role}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[10px] text-zinc-500 border-t border-zinc-900/60 pt-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} className="text-zinc-600" />
                        <span>{int.interviewDate}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} className="text-zinc-600" />
                        <span>{int.interviewTime} EST</span>
                      </div>
                      {int.interviewer && (
                        <div className="flex items-center gap-1.5 col-span-2">
                          <User size={12} className="text-zinc-600" />
                          <span>Interviewer: {int.interviewer}</span>
                        </div>
                      )}
                    </div>

                    {int.notes && (
                      <p className="text-[10px] text-zinc-400 leading-relaxed bg-zinc-950 p-3 rounded-xl border border-zinc-900 mt-2">
                        {int.notes}
                      </p>
                    )}
                  </div>

                  {/* Complete/Cancel controls */}
                  <div className="flex md:flex-col justify-end gap-2 border-t md:border-t-0 border-zinc-900/50 pt-3 md:pt-0">
                    <button
                      onClick={() => handleUpdateStatus(int.id, 'COMPLETED')}
                      className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 bg-emerald-950/30 hover:bg-emerald-950/60 text-emerald-400 border border-emerald-900/40 text-[10px] font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <CheckCircle size={12} />
                      Mark Completed
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(int.id, 'CANCELLED')}
                      className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 bg-red-950/30 hover:bg-red-950/60 text-red-400 border border-red-900/40 text-[10px] font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <XCircle size={12} />
                      Cancel Round
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Past History timeline */}
        <div className="space-y-6">
          <h3 className="font-semibold text-sm text-zinc-300 flex items-center gap-2 border-b border-zinc-900 pb-3">
            <CheckCircle size={16} className="text-emerald-400" />
            Completed / Cancelled
          </h3>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {pastInterviews.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">No past interviews logged</p>
            ) : (
              pastInterviews.map(int => (
                <div key={int.id} className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2 relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-zinc-200">{int.companyName}</h4>
                      <p className="text-[9px] text-zinc-500">{int.role} | Round {int.roundNumber}</p>
                    </div>
                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                      int.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {int.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-zinc-500">
                    <span>{int.interviewType}</span>
                    <span>{int.interviewDate}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Schedule Interview Modal */}
      <AnimatePresence>
        {scheduleOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setScheduleOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-md relative z-10"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Schedule Interview Round</h3>
                <button onClick={() => setScheduleOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Job Application</label>
                  <select
                    required
                    value={selectedAppId}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 text-zinc-300"
                  >
                    <option value="">Select active application...</option>
                    {apps.map(a => (
                      <option key={a.id} value={a.id}>{a.companyName} - {a.role}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Round Type</label>
                    <select
                      value={interviewType}
                      onChange={(e) => setInterviewType(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 text-zinc-300"
                    >
                      <option>Technical Screen</option>
                      <option>Coding Live</option>
                      <option>System Design</option>
                      <option>Behavioral (HR)</option>
                      <option>Manager Round</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Round Number</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={roundNumber}
                      onChange={(e) => setRoundNumber(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Interview Date</label>
                    <input
                      type="date"
                      required
                      value={interviewDate}
                      onChange={(e) => setInterviewDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Interview Time</label>
                    <input
                      type="time"
                      required
                      value={interviewTime}
                      onChange={(e) => setInterviewTime(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Interviewer Name</label>
                  <input
                    type="text"
                    value={interviewer}
                    onChange={(e) => setInterviewer(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Preparation / Round Notes</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preparation checklist, core topics, system designs requirements."
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" size={14} /> : 'Schedule Interview'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
