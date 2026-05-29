'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { notificationApi } from '@/lib/api';
import {
  LayoutDashboard,
  Layers,
  Kanban,
  Calendar,
  TrendingUp,
  FileText,
  Clock,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Loader2
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Resumes', href: '/dashboard/resumes', icon: Layers },
  { name: 'Applications', href: '/dashboard/applications', icon: Kanban },
  { name: 'Interviews', href: '/dashboard/interviews', icon: Calendar },
  { name: 'Offers', href: '/dashboard/offers', icon: TrendingUp },
  { name: 'Cover Letters', href: '/dashboard/cover-letters', icon: FileText },
  { name: 'Analytics', href: '/dashboard/analytics', icon: Clock },
  { name: 'Timeline', href: '/dashboard/timeline', icon: Clock },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Authenticate check
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  // Fetch unread count
  useEffect(() => {
    async function fetchUnread() {
      if (isAuthenticated) {
        try {
          const res = await notificationApi.getUnreadCount();
          setUnreadNotifications(res.data.unreadCount);
        } catch (error) {
          console.error(error);
        }
      }
    }
    fetchUnread();
    
    // Poll every 30 seconds for alerts (standard SaaS experience)
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030303]">
        <div className="text-center space-y-4">
          <Loader2 className="animate-spin text-indigo-500 mx-auto" size={40} />
          <p className="text-zinc-500 text-sm">Loading your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-[#030303] text-zinc-100 relative">
      {/* Background radial overlays */}
      <div className="absolute top-0 right-0 w-[40vw] h-[40vw] rounded-full bg-indigo-500/2 blur-[100px] pointer-events-none" />
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex md:w-64 md:flex-col fixed inset-y-0 border-r border-zinc-900/80 bg-zinc-950/40 backdrop-blur-xl z-20">
        {/* Logo */}
        <div className="px-6 py-6 flex items-center gap-2 border-b border-zinc-900/50">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            R1
          </div>
          <span className="font-semibold text-base tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            ResumeOne
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-[0_4px_15px_rgba(99,102,241,0.2)]'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-zinc-900/50">
          <div className="flex items-center gap-3 p-2 bg-zinc-900/20 border border-zinc-900/40 rounded-xl mb-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-200 truncate">{user.name}</p>
              <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/5 transition-all cursor-pointer"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-zinc-900/50 bg-[#030303]/60 backdrop-blur-md px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-zinc-400 hover:text-zinc-200"
            >
              <Menu size={22} />
            </button>
            <h1 className="font-semibold text-lg text-zinc-100 capitalize">
              {pathname.split('/').pop() === 'dashboard' ? 'Overview' : pathname.split('/').pop()?.replace('-', ' ')}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick stats widget / user info */}
            <span className="hidden sm:inline-flex text-xs bg-zinc-900/80 border border-zinc-800 text-zinc-400 px-3 py-1.5 rounded-full items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Target: {user.targetRole || 'Software Engineer'}
            </span>

            {/* Notification alert bell */}
            <Link
              href="/dashboard/timeline"
              className="relative p-2 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <Bell size={20} />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white animate-pulse">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Dashboard Pages wrapper */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 flex md:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          
          <aside className="relative flex w-64 max-w-xs flex-col bg-zinc-950 border-r border-zinc-900 p-6">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">
                  R1
                </div>
                <span className="font-semibold text-base text-white">ResumeOne</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
                    }`}
                  >
                    <Icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-zinc-900 mt-auto">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/5 transition-all"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
