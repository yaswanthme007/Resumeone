'use client';

import React, { useState, useEffect } from 'react';
import { analyticsApi } from '@/lib/api';
import { 
  Loader2, 
  BarChart2, 
  PieChart as PieIcon, 
  TrendingUp, 
  TrendingDown, 
  Layers,
  Kanban,
  Calendar,
  Percent
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

// Dynamic imports for charts to prevent SSR mismatch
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

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#14b8a6', '#ef4444'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const res = await analyticsApi.getSummary();
      setStats(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  const kpis = [
    { name: 'Total Resumes', value: stats.totalResumes, icon: Layers, color: 'text-indigo-400' },
    { name: 'Total Applications', value: stats.totalApplications, icon: Kanban, color: 'text-purple-400' },
    { name: 'Scheduled Interviews', value: stats.interviewsScheduled, icon: Calendar, color: 'text-pink-400' },
    { name: 'Offers Logged', value: stats.offersReceived, icon: TrendingUp, color: 'text-emerald-400' },
    { name: 'Overall Success Rate', value: `${stats.successRate.toFixed(1)}%`, icon: Percent, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-100">Hiring Analytics</h2>
        <p className="text-zinc-400 text-xs mt-0.5">Statistical breakdown of your application response rates and pipelines.</p>
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={kpi.name}
              className="glass-card p-5 rounded-2xl"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] uppercase font-semibold tracking-wider text-zinc-500">{kpi.name}</span>
                <Icon className={kpi.color} size={16} />
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-zinc-100">{kpi.value}</h3>
            </motion.div>
          );
        })}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Applications Trend area chart */}
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="font-semibold text-sm mb-6 text-zinc-300 flex items-center gap-2">
            <TrendingUp size={16} className="text-indigo-400" />
            Monthly Applications Trend
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.applicationsPerMonth} margin={{ left: -20, right: 10 }}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorTrend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline breakdown bar chart */}
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="font-semibold text-sm mb-6 text-zinc-300 flex items-center gap-2">
            <BarChart2 size={16} className="text-purple-400" />
            Pipeline Status Breakdown
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.statusBreakdown} margin={{ left: -20, right: 10 }}>
                <XAxis dataKey="status" stroke="#3f3f46" fontSize={10} tickLine={false} />
                <YAxis stroke="#3f3f46" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '10px' }}
                  labelClassName="text-xs text-zinc-400 font-bold"
                  itemStyle={{ fontSize: '12px', color: '#fff' }}
                />
                <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={30}>
                  {stats.statusBreakdown.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resume usage distribution pie chart */}
        <div className="glass-card p-6 rounded-2xl">
          <h3 className="font-semibold text-sm mb-6 text-zinc-300 flex items-center gap-2">
            <PieIcon size={16} className="text-pink-400" />
            Resume Usage Distribution
          </h3>
          {stats.resumeUsageDistribution.length === 0 ? (
            <div className="text-center py-20 text-xs text-zinc-500">No data compiled.</div>
          ) : (
            <div className="h-64 w-full relative flex items-center justify-center">
              <div className="w-[60%] h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.resumeUsageDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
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
              </div>
              <div className="w-[40%] space-y-2 text-[10px]">
                {stats.resumeUsageDistribution.map((entry: any, index: number) => (
                  <div key={entry.versionLabel} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-zinc-400 truncate max-w-[120px]">{entry.versionLabel}</span>
                    <span className="font-bold text-zinc-200">({entry.count})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Performance metrics overview card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-sm mb-6 text-zinc-300">Performance Ratios</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">Application Response Ratio</span>
                <span className="font-bold text-emerald-400">High response</span>
              </div>
              <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '72%' }} />
              </div>

              <div className="flex justify-between items-center text-xs pt-2">
                <span className="text-zinc-400">Offer Conversion Ratio</span>
                <span className="font-bold text-indigo-400">Active offers</span>
              </div>
              <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${stats.successRate.toFixed(0)}%` }} />
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-4 mt-6 text-[10px] text-zinc-500 leading-relaxed">
            Data compiles dynamically from your job pipeline updates. Accept offers inside the Offer Comparator panel to flag complete pipelines.
          </div>
        </div>

      </div>
    </div>
  );
}
