'use client';

import React, { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { createClient } from '@/lib/supabase/client';
import { AppLink, useAppNavigation } from '@/components/NavigationContext';
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Wrench,
  Briefcase,
  GraduationCap,
  Users,
  Award,
  Trophy,
  Languages,
  Activity,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Shield,
  Monitor,
  Palette,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Desktop & Identity',
    items: [
      { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/appearance', label: 'Appearance & UI', icon: Palette },
      { href: '/admin/desktop', label: 'Desktop & Dock', icon: Monitor },
      { href: '/admin/profile', label: 'Profile & Contact', icon: User },
    ],
  },
  {
    title: 'Icons & Windows',
    items: [
      { href: '/admin/projects', label: 'Projects', icon: FolderGit2 },
      { href: '/admin/skills', label: 'Tech Stack', icon: Wrench },
      { href: '/admin/experience', label: 'Experience', icon: Briefcase },
      { href: '/admin/education', label: 'Education', icon: GraduationCap },
      { href: '/admin/leadership', label: 'Leadership & Hack', icon: Users },
      { href: '/admin/certifications', label: 'Credentials', icon: Award },
      { href: '/admin/achievements', label: 'Honors & Tier', icon: Trophy },
      { href: '/admin/languages', label: 'Languages', icon: Languages },
    ],
  },
  {
    title: 'Archive',
    items: [
      { href: '/admin/status', label: 'Status (Legacy)', icon: Activity },
    ],
  },
];

interface AdminNavProps {
  userEmail?: string;
  children?: React.ReactNode;
}

export function AdminNav({ userEmail, children }: AdminNavProps) {
  const { pathname, navigate } = useAppNavigation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Error during sign out:', err);
    }
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F2] dark:bg-[#111111] text-[#111111] dark:text-[#F5F5F2] flex flex-col md:flex-row font-sans selection:bg-[#111111] selection:text-[#F5F5F2] dark:selection:bg-[#F5F5F2] dark:selection:text-[#111111] transition-colors">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#F5F5F2] dark:hover:bg-[#222222]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            Admin Console
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle showLabel={false} />
          <AppLink
            href="/"
            className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] text-xs font-mono"
            title="View Public Site"
          >
            <ExternalLink className="w-4 h-4" />
          </AppLink>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-[#181818] border-r border-[#D8D8D5] dark:border-[#333333] flex flex-col justify-between transform transition-transform duration-200 md:translate-x-0 md:static md:inset-auto md:min-h-screen ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-[#D8D8D5] dark:border-[#333333] flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase">
                <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>SP // ADMIN</span>
              </div>
              <h2 className="text-base font-black tracking-tight mt-1 text-[#111111] dark:text-[#F5F5F2]">
                Portfolio Control
              </h2>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1 text-[#666666]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                <div className="px-3 pb-1 text-[9px] font-mono uppercase tracking-[0.16em] text-[#888888] dark:text-[#777777]">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <AppLink
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 text-xs font-mono tracking-wide transition-colors ${
                        isActive
                          ? 'bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] font-bold'
                          : 'text-[#555555] dark:text-[#A8A8A8] hover:bg-[#F5F5F2] dark:hover:bg-[#222222] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </AppLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar bottom */}
        <div className="p-4 border-t border-[#D8D8D5] dark:border-[#333333] space-y-3 bg-[#FAFAF8] dark:bg-[#141414]">
          <div className="text-[10px] font-mono text-[#666666] dark:text-[#888888] truncate">
            {userEmail || 'admin@shivapeddi.dev'}
          </div>

          <div className="flex items-center gap-2">
            <AppLink
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] py-1.5 px-2 text-[11px] font-mono tracking-wider hover:bg-[#F0F0EE] dark:hover:bg-[#202020] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </AppLink>

            <button
              onClick={handleSignOut}
              disabled={loggingOut}
              className="inline-flex items-center justify-center p-1.5 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-xs"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818]">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              [ CMS CONTROL // POSTGRESQL ]
            </span>
          </div>

          <div className="flex items-center gap-4">
            <AppLink
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#666666] dark:text-[#A8A8A8] hover:text-[#111111] dark:hover:text-[#F5F5F2] transition-colors"
            >
              <span>View Portfolio</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </AppLink>
            <div className="h-4 w-px bg-[#D8D8D5] dark:border-[#333333]" />
            <ThemeToggle />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
