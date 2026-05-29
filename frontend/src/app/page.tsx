'use client';

import React from 'react';
import Link from 'next/link';
import { Layers, Kanban, Calendar, TrendingUp, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#030303] text-zinc-100 selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Background visual circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none animate-pulse-slow" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10 border-b border-zinc-900/50">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]">
            R1
          </div>
          <span className="font-semibold text-lg tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            ResumeOne
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-zinc-400 hover:text-zinc-200 transition-colors">
            Sign In
          </Link>
          <Link href="/register" className="text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-100 px-4 py-2 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-all">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 flex flex-col justify-center items-center text-center py-20 z-10">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs px-3.5 py-1.5 rounded-full mb-8 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
          Introducing ResumeOne v1.0
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight mb-8">
          Professional Resume Versioning &amp;{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Job Application Tracking
          </span>
        </h1>
        
        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
          Stop managing resumes in random directories. Track your application status, manage cover letters, schedule interviews, and compare job offers on one unified platform.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20 w-full max-w-md">
          <Link href="/register" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-8 py-4 rounded-xl shadow-[0_4px_30px_rgba(99,102,241,0.25)] hover:shadow-[0_4px_30px_rgba(99,102,241,0.4)] transition-all">
            Start Tracking Free
            <ChevronRight size={18} />
          </Link>
          <Link href="/login" className="w-full sm:w-auto inline-flex items-center justify-center bg-zinc-900/80 hover:bg-zinc-800/80 text-zinc-100 font-medium px-8 py-4 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-all backdrop-blur-md">
            Live Sandbox Demo
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full text-left">
          <div className="glass-card p-6 rounded-2xl">
            <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 mb-6">
              <Layers size={22} />
            </div>
            <h3 className="font-semibold text-lg mb-2">Resume Control</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Upload PDF/DOCX resumes. Auto-generate tags and maintain chronological change logs (V1.0, V1.1) mapping what skills you added or removed.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20 mb-6">
              <Kanban size={22} />
            </div>
            <h3 className="font-semibold text-lg mb-2">Kanban Pipeline</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Visualize your pipeline. Drag-n-drop applications from applied, assessment, interviews, to offer stages seamlessly.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 border border-pink-500/20 mb-6">
              <Calendar size={22} />
            </div>
            <h3 className="font-semibold text-lg mb-2">Interview Manager</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Track upcoming rounds, calendar dates, interviewer notes, and count down the days with real-time countdown clocks.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 mb-6">
              <TrendingUp size={22} />
            </div>
            <h3 className="font-semibold text-lg mb-2">Offer Comparator</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Compare base salaries, bonuses, locations, and hybrid models side-by-side. Our platform highlights the optimal CTC offer.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 border-t border-zinc-900/50 flex flex-col sm:flex-row justify-between items-center z-10 text-xs text-zinc-500">
        <p>&copy; {new Date().getFullYear()} ResumeOne. Built for builders.</p>
        <div className="flex gap-6 mt-4 sm:mt-0">
          <a href="#" className="hover:text-zinc-300 transition-colors">Privacy</a>
          <a href="#" className="hover:text-zinc-300 transition-colors">Terms</a>
          <a href="#" className="hover:text-zinc-300 transition-colors">Contact</a>
        </div>
      </footer>
    </div>
  );
}
