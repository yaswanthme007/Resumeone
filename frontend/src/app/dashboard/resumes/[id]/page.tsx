'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { resumeApi, applicationApi } from '@/lib/api';
import { 
  ArrowLeft, 
  Layers, 
  Calendar, 
  Tag, 
  Download, 
  FileText, 
  GitCompare, 
  Plus, 
  Check, 
  Minus, 
  RefreshCw,
  Loader2,
  Trash2
} from 'lucide-react';
import Link from 'next/link';

export default function ResumeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const resumeId = params.id as string;

  const [resume, setResume] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  
  // Comparison state
  const [compareMode, setCompareMode] = useState(false);
  const [compareTargetId, setCompareTargetId] = useState<string | null>(null);

  async function loadData() {
    try {
      const [res, appRes] = await Promise.all([
        resumeApi.getById(resumeId),
        applicationApi.getAll()
      ]);
      setResume(res.data);
      
      // Filter applications that used any version of this resume
      const versions = res.data.versions || [];
      const versionIds = versions.map((v: any) => v.id);
      const filteredApps = appRes.data.filter((a: any) => versionIds.includes(a.resumeVersionId));
      setApplications(filteredApps);

      if (versions.length > 0) {
        setSelectedVersionId(versions[0].id);
      }
    } catch (error) {
      console.error(error);
      router.push('/dashboard/resumes');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (resumeId) {
      loadData();
    }
  }, [resumeId]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  const selectedVersion = resume.versions.find((v: any) => v.id === selectedVersionId);
  const compareVersion = resume.versions.find((v: any) => v.id === compareTargetId);

  // Applications using selected version
  const appsUsingSelected = applications.filter(a => a.resumeVersionId === selectedVersionId);

  const handleDeleteResume = async () => {
    if (confirm("Are you sure you want to delete this entire resume catalog and all its versions?")) {
      try {
        await resumeApi.delete(resumeId);
        router.push('/dashboard/resumes');
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard/resumes" 
            className="p-2 bg-zinc-950 border border-zinc-900 rounded-xl text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-100">{resume.title}</h2>
            <p className="text-zinc-400 text-xs mt-0.5">{resume.description}</p>
          </div>
        </div>
        <button
          onClick={handleDeleteResume}
          className="flex items-center gap-2 bg-red-950/40 hover:bg-red-950/80 text-red-400 border border-red-900/50 hover:border-red-900 font-medium text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
        >
          <Trash2 size={14} />
          Delete Catalog
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Version History Log Timeline */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-sm mb-4 text-zinc-300 flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Layers size={16} className="text-indigo-400" />
              Version Timeline
            </h3>
            
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {resume.versions.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-xs">
                  No versions uploaded yet. Upload V1.0 from the dashboard overview.
                </div>
              ) : (
                resume.versions.map((ver: any) => {
                  const isSelected = ver.id === selectedVersionId;
                  const isCompareTarget = ver.id === compareTargetId;
                  return (
                    <div 
                      key={ver.id}
                      onClick={() => {
                        if (compareMode) {
                          if (ver.id === selectedVersionId) return; // cannot compare with itself
                          setCompareTargetId(ver.id);
                        } else {
                          setSelectedVersionId(ver.id);
                        }
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                        isSelected 
                          ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-200' 
                          : isCompareTarget && compareMode
                          ? 'bg-purple-600/10 border-purple-500/50 text-purple-200'
                          : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">{ver.versionNumber}</span>
                          <span className="text-[9px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-500">
                            {new Date(ver.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <p className="text-[10px] truncate max-w-[180px] mt-1 opacity-80">{ver.notes}</p>
                      </div>
                      
                      {/* Status indicator badges */}
                      {isSelected && (
                        <span className="text-[8px] uppercase tracking-wider bg-indigo-600/20 text-indigo-400 font-bold px-2 py-0.5 rounded-full border border-indigo-500/20">
                          Active
                        </span>
                      )}
                      {isCompareTarget && compareMode && (
                        <span className="text-[8px] uppercase tracking-wider bg-purple-600/20 text-purple-400 font-bold px-2 py-0.5 rounded-full border border-purple-500/20">
                          Compare
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-4 mt-6">
            <button
              onClick={() => {
                setCompareMode(!compareMode);
                setCompareTargetId(null);
              }}
              className={`w-full flex items-center justify-center gap-2 font-medium text-xs py-2.5 rounded-xl border transition-all cursor-pointer ${
                compareMode 
                  ? 'bg-purple-950/20 border-purple-900 text-purple-400 hover:bg-purple-950/40'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:border-zinc-700'
              }`}
            >
              <GitCompare size={14} />
              {compareMode ? 'Cancel Compare Mode' : 'Toggle Compare Mode'}
            </button>
          </div>
        </div>

        {/* Right Columns: Detail / Comparison View */}
        <div className="lg:col-span-2 space-y-6">
          {compareMode && compareVersion && selectedVersion ? (
            /* Comparison Mode View */
            <div className="glass-card p-6 rounded-2xl relative overflow-hidden">
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-purple-500/5 blur-[50px]" />
              
              <div className="flex justify-between items-center mb-6 border-b border-zinc-900 pb-4">
                <h3 className="font-bold text-sm text-zinc-300 flex items-center gap-2">
                  <GitCompare className="text-purple-400" size={18} />
                  Side-by-Side Version Comparison
                </h3>
                <span className="text-[10px] font-semibold bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full border border-purple-500/20">
                  {selectedVersion.versionNumber} vs {compareVersion.versionNumber}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Column A: Primary selected version */}
                <div className="space-y-4 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-indigo-400 block mb-1">Primary Version</span>
                    <h4 className="text-base font-bold text-zinc-100">{selectedVersion.versionNumber}</h4>
                    <p className="text-xs text-zinc-400 mt-1">{selectedVersion.notes}</p>
                  </div>
                  
                  <div className="border-t border-zinc-800/80 pt-3 space-y-3">
                    <div>
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">Added Skills</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900">
                        {selectedVersion.comparisonAddedSkills || 'None'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-red-400 uppercase tracking-wider block mb-1">Removed Skills</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900">
                        {selectedVersion.comparisonRemovedSkills || 'None'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">Updated Projects</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900">
                        {selectedVersion.comparisonUpdatedProjects || 'None'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Column B: Target Comparison version */}
                <div className="space-y-4 p-4 bg-purple-500/5 border border-purple-500/10 rounded-xl">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-purple-400 block mb-1">Comparison Target</span>
                    <h4 className="text-base font-bold text-zinc-100">{compareVersion.versionNumber}</h4>
                    <p className="text-xs text-zinc-400 mt-1">{compareVersion.notes}</p>
                  </div>
                  
                  <div className="border-t border-zinc-800/80 pt-3 space-y-3">
                    <div>
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">Added Skills</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900">
                        {compareVersion.comparisonAddedSkills || 'None'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-red-400 uppercase tracking-wider block mb-1">Removed Skills</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900">
                        {compareVersion.comparisonRemovedSkills || 'None'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">Updated Projects</span>
                      <p className="text-xs text-zinc-300 bg-zinc-950 p-2.5 rounded-lg border border-zinc-900">
                        {compareVersion.comparisonUpdatedProjects || 'None'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : compareMode && !compareVersion ? (
            /* Choose Target Prompt */
            <div className="glass-card p-12 rounded-2xl text-center border-dashed border-purple-500/20 flex flex-col items-center justify-center">
              <GitCompare size={36} className="text-purple-400 mb-4 animate-pulse" />
              <h3 className="font-bold text-zinc-200 text-sm">Select Comparison Target</h3>
              <p className="text-zinc-500 text-xs mt-2 max-w-sm leading-relaxed">
                Click on any other version in the timeline catalog on the left to compare it side-by-side with {selectedVersion?.versionNumber || 'the active version'}.
              </p>
            </div>
          ) : selectedVersion ? (
            /* Single Version Detail View */
            <div className="space-y-6">
              {/* Main Version Details card */}
              <div className="glass-card p-6 rounded-2xl relative overflow-hidden">
                {/* Visual accents */}
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-indigo-500/5 blur-[60px]" />
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-zinc-900 pb-4">
                  <div>
                    <span className="text-[10px] font-semibold bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-md">
                      Version {selectedVersion.versionNumber}
                    </span>
                    <h3 className="font-bold text-sm text-zinc-300 mt-2 flex items-center gap-2">
                      <FileText size={16} />
                      {selectedVersion.fileName}
                    </h3>
                  </div>
                  
                  <a
                    href={selectedVersion.storageUrl}
                    download
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors"
                  >
                    <Download size={14} />
                    Download File
                  </a>
                </div>

                <div className="space-y-6">
                  {/* Notes & tags row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Version Notes</span>
                      <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-950/40 p-3 rounded-xl border border-zinc-900">
                        {selectedVersion.notes || 'No notes left for this iteration.'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Version Tags</span>
                      <div className="flex flex-wrap gap-1 bg-zinc-950/40 p-3 rounded-xl border border-zinc-900 min-h-[46px] items-center">
                        {selectedVersion.tags ? selectedVersion.tags.split(',').map((tag: string) => (
                          <span key={tag} className="inline-flex items-center gap-0.5 text-[8px] font-bold bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md">
                            <Tag size={8} />
                            {tag.trim()}
                          </span>
                        )) : <span className="text-[10px] text-zinc-600">No tags linked to this version.</span>}
                      </div>
                    </div>
                  </div>

                  {/* Comparisons box */}
                  <div className="border-t border-zinc-900 pt-6">
                    <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-4">Chronological Change Log Diffs</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-2xl">
                        <div className="flex items-center gap-1.5 text-emerald-400 mb-2">
                          <Check size={14} />
                          <span className="text-[9px] font-bold uppercase">Added Skills</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {selectedVersion.comparisonAddedSkills || 'No skills added.'}
                        </p>
                      </div>

                      <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-2xl">
                        <div className="flex items-center gap-1.5 text-red-400 mb-2">
                          <Minus size={14} />
                          <span className="text-[9px] font-bold uppercase">Removed Skills</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {selectedVersion.comparisonRemovedSkills || 'No skills removed.'}
                        </p>
                      </div>

                      <div className="p-4 bg-indigo-950/20 border border-indigo-900/30 rounded-2xl">
                        <div className="flex items-center gap-1.5 text-indigo-400 mb-2">
                          <RefreshCw size={14} />
                          <span className="text-[9px] font-bold uppercase">Updated Projects</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {selectedVersion.comparisonUpdatedProjects || 'No projects updated.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Linked Applications Widget */}
              <div className="glass-card p-6 rounded-2xl">
                <h3 className="font-semibold text-sm mb-4 text-zinc-300 border-b border-zinc-900 pb-3">
                  Applications using {selectedVersion.versionNumber} ({appsUsingSelected.length})
                </h3>
                
                {appsUsingSelected.length === 0 ? (
                  <p className="text-zinc-500 text-xs py-2">
                    No active job applications have been submitted with this specific resume version.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[30vh] overflow-y-auto pr-1">
                    {appsUsingSelected.map(app => (
                      <div key={app.id} className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl flex justify-between items-center">
                        <div>
                          <h4 className="text-xs font-bold text-zinc-200">{app.companyName}</h4>
                          <p className="text-[10px] text-zinc-400 mt-0.5">{app.role}</p>
                        </div>
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                          app.status === 'ACCEPTED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          app.status === 'REJECTED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        }`}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
