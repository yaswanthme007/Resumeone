'use client';

import React, { useState, useEffect } from 'react';
import { resumeApi } from '@/lib/api';
import { Layers, Search, Tag, Calendar, Plus, ChevronRight, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ResumesPage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Load resumes
  async function loadResumes() {
    try {
      const res = await resumeApi.getAll();
      setResumes(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  // Extract all unique tags for filter pills
  const allTags = Array.from(
    new Set(
      resumes
        .flatMap(r => r.tags ? r.tags.split(',').map((t: string) => t.trim()) : [])
        .filter((t: string) => t !== '')
    )
  ) as string[];

  // Filter resumes by search term and selected tag
  const filteredResumes = resumes.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTag = !selectedTag || 
                       (r.tags && r.tags.split(',').map((t: string) => t.trim().toLowerCase()).includes(selectedTag.toLowerCase()));
    
    return matchesSearch && matchesTag;
  });

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-100">Resume Version Control</h2>
        <p className="text-zinc-400 text-xs">Upload new documents, create tags, and manage version history iterations.</p>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between border-b border-zinc-900/60 pb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 text-zinc-500" size={16} />
          <input
            type="text"
            placeholder="Search resumes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 transition-all text-zinc-100"
          />
        </div>

        {/* Dynamic Tags pills */}
        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-colors cursor-pointer ${
              !selectedTag 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            All Tags
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-colors cursor-pointer ${
                tag === selectedTag 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Resumes Grid */}
      {filteredResumes.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center flex flex-col items-center justify-center max-w-md mx-auto">
          <Layers size={36} className="text-zinc-600 mb-4 opacity-50" />
          <h3 className="font-semibold text-zinc-300 text-sm">No Resumes Found</h3>
          <p className="text-zinc-500 text-xs mt-1.5 max-w-xs leading-relaxed">
            Create a parent resume catalog inside the Overview dashboard, or clear your search query to see active resumes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredResumes.map((resume) => (
            <div key={resume.id} className="glass-card p-6 rounded-2xl flex flex-col justify-between h-56 relative overflow-hidden group">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-indigo-500/5 blur-[30px] group-hover:bg-indigo-500/10 transition-all duration-300" />
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-indigo-400">
                    {resume.versions.length} Version{resume.versions.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-[10px] font-medium text-zinc-500 flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(resume.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-zinc-100 group-hover:text-indigo-400 transition-colors truncate">
                  {resume.title}
                </h3>
                <p className="text-zinc-400 text-xs mt-2 line-clamp-2 leading-relaxed">
                  {resume.description || 'No description provided.'}
                </p>
              </div>

              <div>
                {/* Tag badges */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {resume.tags ? resume.tags.split(',').slice(0, 3).map((tag: string) => (
                    <span key={tag} className="inline-flex items-center gap-0.5 text-[8px] font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md">
                      <Tag size={8} />
                      {tag.trim()}
                    </span>
                  )) : null}
                  {resume.tags && resume.tags.split(',').length > 3 && (
                    <span className="text-[8px] font-semibold text-zinc-500 px-1 py-0.5">
                      +{resume.tags.split(',').length - 3} more
                    </span>
                  )}
                </div>

                <Link
                  href={`/dashboard/resumes/${resume.id}`}
                  className="w-full inline-flex items-center justify-between bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold py-2 px-4 rounded-xl border border-zinc-800 transition-all"
                >
                  Manage History
                  <ArrowRight size={14} className="text-zinc-500 group-hover:text-indigo-400 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
