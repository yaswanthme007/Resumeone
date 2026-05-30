'use client';

import React, { useState, useEffect } from 'react';
import { offerApi, applicationApi } from '@/lib/api';
import { 
  TrendingUp, 
  MapPin, 
  Briefcase, 
  Calendar, 
  Check, 
  X, 
  Plus, 
  Loader2,
  DollarSign,
  Award,
  Sparkles,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function OffersPage() {
  const [offers, setOffers] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Add Offer Form Modal State
  const [addOpen, setAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [appId, setAppId] = useState('');
  const [ctc, setCtc] = useState('');
  const [baseSalary, setBaseSalary] = useState('');
  const [bonus, setBonus] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('HYBRID');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [benefits, setBenefits] = useState('');

  async function loadData() {
    try {
      const [offerRes, appRes] = await Promise.all([
        offerApi.getAll(),
        applicationApi.getAll()
      ]);
      setOffers(offerRes.data);
      // Filter applications that are ready or active for offer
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

  const handleUpdateStatus = async (id: string, currentOffer: any, newStatus: string) => {
    try {
      // Optimistic Update
      setOffers(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      await offerApi.update(id, { ...currentOffer, status: newStatus });
      loadData();
    } catch (err) {
      console.error(err);
      loadData();
    }
  };

  const handleCreateOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId || !ctc || !baseSalary) return;
    setSubmitting(true);
    try {
      await offerApi.create({
        applicationId: appId,
        ctc,
        baseSalary,
        bonus,
        location,
        workMode,
        joiningDate,
        benefits
      });
      setAddOpen(false);
      setAppId('');
      setCtc('');
      setBaseSalary('');
      setBonus('');
      setLocation('');
      setBenefits('');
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

  // Find optimal offer (highest CTC)
  const activeOffers = offers.filter(o => o.status !== 'DECLINED');
  const optimalOffer = activeOffers.length > 0 
    ? activeOffers.reduce((prev, curr) => (prev.ctc > curr.ctc) ? prev : curr) 
    : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-100">Offer Comparator</h2>
          <p className="text-zinc-400 text-xs mt-0.5">Compare compensation models side-by-side and accept optimal packages.</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors cursor-pointer"
        >
          <Plus size={14} />
          Add Job Offer
        </button>
      </div>

      {offers.length === 0 ? (
        <div className="glass-card p-16 rounded-2xl text-center flex flex-col items-center justify-center max-w-md mx-auto">
          <TrendingUp size={36} className="text-zinc-600 mb-4 opacity-50" />
          <h3 className="font-semibold text-zinc-300 text-sm">No Active Offers Yet</h3>
          <p className="text-zinc-500 text-xs mt-2 leading-relaxed">
            Change job status to "Offer Received" on the pipeline dashboard, or manually input a new job offer here.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Side by side Comparator Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map(offer => {
              const isOptimal = optimalOffer && offer.id === optimalOffer.id && offer.status !== 'DECLINED';
              const isAccepted = offer.status === 'ACCEPTED';
              const isDeclined = offer.status === 'DECLINED';

              return (
                <div 
                  key={offer.id} 
                  className={`glass-card p-6 rounded-2xl flex flex-col justify-between min-h-[460px] relative transition-all duration-300 border ${
                    isAccepted 
                      ? 'border-emerald-500 bg-emerald-950/5' 
                      : isOptimal
                      ? 'border-indigo-500/50 bg-indigo-950/5 shadow-[0_0_20px_rgba(99,102,241,0.1)]'
                      : isDeclined
                      ? 'opacity-40 border-zinc-900'
                      : 'border-zinc-900/60 hover:border-zinc-800'
                  }`}
                >
                  {/* Optimal Ribbon Tag */}
                  {isOptimal && !isAccepted && (
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1 text-[8px] uppercase tracking-wider bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded font-bold">
                      <Sparkles size={8} />
                      Optimal CTC
                    </span>
                  )}
                  {isAccepted && (
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1 text-[8px] uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                      <Check size={8} />
                      Accepted
                    </span>
                  )}

                  <div className="space-y-6">
                    {/* Upper */}
                    <div>
                      <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider">
                        {offer.workMode} | {offer.location || 'N/A'}
                      </span>
                      <h3 className="font-bold text-base text-zinc-100 mt-1 truncate">{offer.companyName}</h3>
                      <p className="text-xs text-zinc-400 mt-0.5 truncate">{offer.role}</p>
                    </div>

                    {/* Financial Metrics */}
                    <div className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-900">
                      <div>
                        <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block">Total Compensation (CTC)</span>
                        <span className="text-xl font-bold text-indigo-400">${offer.ctc.toLocaleString()} LPA</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 border-t border-zinc-900/80 pt-2.5">
                        <div>
                          <span className="text-[8px] font-semibold text-zinc-500 uppercase block">Base Salary</span>
                          <span className="text-xs font-bold text-zinc-300">${offer.baseSalary.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[8px] font-semibold text-zinc-500 uppercase block">Performance Bonus</span>
                          <span className="text-xs font-bold text-zinc-300">${offer.bonus.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Joining Date & Benefits details */}
                    <div className="space-y-2.5 text-[10px] text-zinc-400">
                      <div className="flex items-center gap-2">
                        <Calendar size={12} className="text-zinc-600" />
                        <span>Joining Date: <strong className="text-zinc-300">{offer.joiningDate}</strong></span>
                      </div>
                      {offer.benefits && (
                        <div className="flex items-start gap-2">
                          <Award size={12} className="text-zinc-600 mt-0.5 flex-shrink-0" />
                          <p className="leading-relaxed text-[9px]">{offer.benefits}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Accept / Decline actions */}
                  {!isAccepted && !isDeclined && (
                    <div className="flex gap-2 border-t border-zinc-900 pt-4 mt-6">
                      <button
                        onClick={() => handleUpdateStatus(offer.id, offer, 'ACCEPTED')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold py-2 px-3 rounded-xl transition-all cursor-pointer shadow-md"
                      >
                        <Check size={12} />
                        Accept Offer
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(offer.id, offer, 'DECLINED')}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-red-400 border border-zinc-800 transition-colors cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  {isAccepted && (
                    <div className="text-center text-[10px] text-emerald-400 bg-emerald-950/20 py-2.5 rounded-xl border border-emerald-900/30 mt-6 font-bold flex items-center justify-center gap-1.5">
                      <Zap size={12} />
                      Hired Package
                    </div>
                  )}

                  {isDeclined && (
                    <div className="text-center text-[10px] text-zinc-600 bg-zinc-950/30 py-2.5 rounded-xl border border-zinc-900/40 mt-6 font-semibold">
                      Declined / Closed
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Offer Modal */}
      <AnimatePresence>
        {addOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setAddOpen(false)} />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 rounded-2xl w-full max-w-md relative z-10 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-base font-bold text-white">Log Job Offer</h3>
                <button onClick={() => setAddOpen(false)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateOfferSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Job Application</label>
                  <select
                    required
                    value={appId}
                    onChange={(e) => setAppId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 text-zinc-300"
                  >
                    <option value="">Select job...</option>
                    {apps.map(a => (
                      <option key={a.id} value={a.id}>{a.companyName} - {a.role}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">CTC (LPA or Total Compensation)</label>
                  <input
                    type="number"
                    required
                    value={ctc}
                    onChange={(e) => setCtc(e.target.value)}
                    placeholder="e.g. 150000"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Base Salary</label>
                    <input
                      type="number"
                      required
                      value={baseSalary}
                      onChange={(e) => setBaseSalary(e.target.value)}
                      placeholder="e.g. 130000"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Joining Bonus</label>
                    <input
                      type="number"
                      value={bonus}
                      onChange={(e) => setBonus(e.target.value)}
                      placeholder="e.g. 20000"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. San Francisco, CA"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Work Mode</label>
                    <select
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 text-zinc-300"
                    >
                      <option>REMOTE</option>
                      <option>HYBRID</option>
                      <option>ONSITE</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Target Joining Date</label>
                  <input
                    type="date"
                    required
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Benefits &amp; Perks</label>
                  <textarea
                    value={benefits}
                    onChange={(e) => setBenefits(e.target.value)}
                    placeholder="Unlimited PTO, medical, matching 401k plans."
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" size={14} /> : 'Log Job Offer'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
