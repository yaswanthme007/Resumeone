'use client';

import React, { useState, useEffect } from 'react';
import { notificationApi, analyticsApi } from '@/lib/api';
import { 
  Bell, 
  Check, 
  Trash2, 
  Loader2, 
  Clock, 
  CheckSquare, 
  AlertCircle,
  Briefcase,
  Layers,
  Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function TimelinePage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [notRes, summaryRes] = await Promise.all([
        notificationApi.getAll(),
        analyticsApi.getSummary()
      ]);
      setNotifications(notRes.data);
      setActivities(summaryRes.data.recentActivities || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      await notificationApi.markRead(id);
    } catch (err) {
      console.error(err);
      loadData();
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      await notificationApi.markAllRead();
      loadData();
    } catch (err) {
      console.error(err);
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
          <h2 className="text-xl font-bold tracking-tight text-zinc-100">Timeline &amp; Notifications</h2>
          <p className="text-zinc-400 text-xs mt-0.5">Chronological audit log of your resume releases and system notifications.</p>
        </div>
        
        {notifications.some(n => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 font-semibold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer"
          >
            <CheckSquare size={14} />
            Mark All Read
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Dynamic Audit Log Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-semibold text-sm text-zinc-300 flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Clock size={16} className="text-indigo-400" />
            Audit Activity Timeline
          </h3>

          <div className="relative border-l border-zinc-900 pl-6 ml-2 space-y-6">
            {activities.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6">No recent actions logged.</p>
            ) : (
              activities.map((act, idx) => {
                const isApp = act.type === 'APPLICATION';
                const isInt = act.type === 'INTERVIEW';
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={act.id} 
                    className="relative"
                  >
                    {/* Timeline bullet dot */}
                    <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border ${
                      isApp ? 'bg-indigo-950 border-indigo-800' : 'bg-purple-950 border-purple-800'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        isApp ? 'bg-indigo-400' : 'bg-purple-400'
                      }`} />
                    </span>

                    <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl space-y-1 hover:border-zinc-800 transition-colors">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] uppercase tracking-wider font-bold text-zinc-500">
                          {act.type}
                        </span>
                        <span className="text-[9px] text-zinc-500 font-semibold">{act.timeAgo}</span>
                      </div>
                      <h4 className="text-xs font-bold text-zinc-200">{act.title}</h4>
                      <p className="text-[10px] text-zinc-400 leading-relaxed">{act.description}</p>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Notifications Alert Inbox */}
        <div className="space-y-6">
          <h3 className="font-semibold text-sm text-zinc-300 flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Bell size={16} className="text-amber-400" />
            Alerts &amp; Notifications ({notifications.filter(n => !n.isRead).length})
          </h3>

          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-12 text-zinc-600 text-xs border border-dashed border-zinc-900 rounded-xl">
                Inbox empty
              </div>
            ) : (
              notifications.map(not => {
                const isInterviewAlert = not.type === 'INTERVIEW_ALERT';
                const isOfferAlert = not.type === 'OFFER_ALERT';
                const isRead = not.isRead;

                return (
                  <div 
                    key={not.id}
                    className={`p-4 rounded-xl border flex gap-3 transition-all relative ${
                      isRead 
                        ? 'bg-zinc-950/40 border-zinc-900/60 text-zinc-500' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 shadow-sm'
                    }`}
                  >
                    <div className="mt-0.5">
                      {isInterviewAlert && <Briefcase size={16} className="text-indigo-400" />}
                      {isOfferAlert && <Sparkles size={16} className="text-emerald-400" />}
                      {!isInterviewAlert && !isOfferAlert && <AlertCircle size={16} className="text-amber-400" />}
                    </div>

                    <div className="flex-1 space-y-1">
                      <p className="text-[10px] leading-relaxed">{not.message}</p>
                      <span className="text-[8px] text-zinc-500 font-semibold block">
                        {new Date(not.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    {!isRead && (
                      <button
                        onClick={() => handleMarkRead(not.id)}
                        className="p-1 hover:bg-zinc-900 rounded text-zinc-400 hover:text-zinc-200 self-start cursor-pointer"
                        title="Mark read"
                      >
                        <Check size={12} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
