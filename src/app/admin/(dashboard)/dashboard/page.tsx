'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { portfolioData } from '@/data/portfolioData';
import { AppLink } from '@/components/NavigationContext';
import {
  FolderGit2,
  Wrench,
  Briefcase,
  GraduationCap,
  Users,
  Award,
  Trophy,
  Languages,
  Activity,
  ArrowUpRight,
  Database,
  CheckCircle2,
  AlertTriangle,
  User,
  Copy,
  Check,
  RefreshCw,
} from 'lucide-react';

interface SupabaseStatus {
  configured: boolean;
  allTablesReady: boolean;
  readyTablesCount: number;
  totalTables: number;
  tables: Record<string, boolean>;
  migrationSql: string;
}

export default function DashboardOverviewPage() {
  const [counts, setCounts] = useState({
    projects: portfolioData.projects.items.length,
    skills: portfolioData.toolkit.categories.reduce((acc, cat) => acc + cat.skills.length, 0),
    experience: portfolioData.experience.items.length,
    education: 2,
    leadership: 1,
    certifications: portfolioData.signals.credentials.length,
    achievements: 1,
    languages: portfolioData.signals.languages.length,
    status: portfolioData.statusBlocks.length,
  });

  const [status, setStatus] = useState<SupabaseStatus | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [checking, setChecking] = useState(false);

  const fetchDbStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch (e) {
      console.error('Error checking DB status:', e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    fetchDbStatus();

    const loadCounts = async () => {
      try {
        const supabase = createClient();
        if (!supabase) return;

        const getCount = async (table: string): Promise<number | null> => {
          try {
            const { count, error } = await supabase
              .from(table)
              .select('id', { count: 'exact', head: true });
            if (error) return null;
            return count;
          } catch {
            return null;
          }
        };

        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => resolve(null), 3000)
        );

        const countsPromise = Promise.all([
          getCount('projects'),
          getCount('skills'),
          getCount('experience'),
          getCount('education'),
          getCount('leadership'),
          getCount('certifications'),
          getCount('achievements'),
          getCount('languages'),
          getCount('status_items'),
        ]);

        const results = await Promise.race([countsPromise, timeoutPromise]);
        if (Array.isArray(results) && results.length === 9) {
          const [p, s, e, ed, l, c, a, lang, st] = results;
          setCounts((prev) => ({
            ...prev,
            projects: p ?? prev.projects,
            skills: s ?? prev.skills,
            experience: e ?? prev.experience,
            education: ed ?? prev.education,
            leadership: l ?? prev.leadership,
            certifications: c ?? prev.certifications,
            achievements: a ?? prev.achievements,
            languages: lang ?? prev.languages,
            status: st ?? prev.status,
          }));
        }
      } catch (err) {
        console.error('Error querying counts in DashboardOverview:', err);
      }
    };

    loadCounts();
  }, []);

  const handleCopySql = () => {
    if (!status?.migrationSql) return;
    navigator.clipboard.writeText(status.migrationSql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const SECTIONS = [
    { title: 'Projects', count: counts.projects, href: '/admin/projects', icon: FolderGit2, desc: 'Dock Projects window + first 2 pinned desktop icons' },
    { title: 'Tech Stack', count: counts.skills, href: '/admin/skills', icon: Wrench, desc: 'Tech Stack icon, window & Dock Py / Nl / Fs / n8n tiles' },
    { title: 'Experience', count: counts.experience, href: '/admin/experience', icon: Briefcase, desc: 'INFOSYS AI desktop icon & Experience window' },
    { title: 'Education', count: counts.education, href: '/admin/education', icon: GraduationCap, desc: 'B.TECH AI-ML icon, Education window & About degree' },
    { title: 'Leadership & Hack', count: counts.leadership, href: '/admin/leadership', icon: Users, desc: 'GDGoC LEAD & KLH 24H HACK icons + Community window' },
    { title: 'Credentials', count: counts.certifications, href: '/admin/certifications', icon: Award, desc: 'Desktop Credentials count badge & expandable archive' },
    { title: 'Honors & Tier', count: counts.achievements, href: '/admin/achievements', icon: Trophy, desc: 'Featured highlight banner inside Credentials window' },
    { title: 'Languages', count: counts.languages, href: '/admin/languages', icon: Languages, desc: 'Desktop Languages count badge & Languages window' },
    { title: 'Status (Legacy)', count: counts.status, href: '/admin/status', icon: Activity, desc: 'Archived from old layout (kept synced, hidden on desktop)' },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
              <span>[ OVERVIEW // DESKTOP PORTFOLIO CMS ]</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
              Portfolio Content Manager
            </h1>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
              Manage every home-screen icon, dock shortcut, and macOS window displayed on Shiva Peddi&apos;s live desktop portfolio.
            </p>
          </div>

          <div className="flex items-center gap-3 border border-[#D8D8D5] dark:border-[#333333] p-3 text-xs font-mono bg-[#F5F5F2] dark:bg-[#111111]">
            <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">Database Engine</div>
              <div className="font-bold">
                {status?.allTablesReady
                  ? 'Supabase Live'
                  : status?.configured
                  ? 'Credentials Active (Migration Pending)'
                  : 'Local Fallback'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Migration Alert Banner if tables not yet created */}
      {status && !status.allTablesReady && (
        <div className="border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 p-5 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-bold">Database Tables Not Initialized in Supabase</div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                  Your Supabase credentials are authenticated, but the database tables need to be created in your Supabase SQL editor.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 bg-amber-900 text-amber-100 dark:bg-amber-200 dark:text-amber-950 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'Copied SQL!' : 'Copy Migration SQL'}</span>
              </button>
              <button
                type="button"
                onClick={fetchDbStatus}
                disabled={checking}
                className="p-1.5 border border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors cursor-pointer"
                title="Refresh Status"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <AppLink
              key={sec.href}
              href={sec.href}
              className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 flex flex-col justify-between group hover:border-[#111111] dark:hover:border-[#F5F5F2] hover:shadow-sm transition-all"
            >
              <div>
                <div className="flex items-center justify-between text-[#666666] dark:text-[#A8A8A8] mb-4">
                  <Icon className="w-5 h-5 text-[#111111] dark:text-[#F5F5F2]" />
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="text-3xl font-black font-mono tracking-tight text-[#111111] dark:text-[#F5F5F2] mb-1">
                  {sec.count}
                </div>
                <h3 className="text-sm font-bold tracking-tight text-[#111111] dark:text-[#F5F5F2]">
                  {sec.title}
                </h3>
                <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-1 leading-relaxed">
                  {sec.desc}
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-[#EDEDEA] dark:border-[#262626] text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#888888] group-hover:text-[#111111] dark:group-hover:text-[#F5F5F2]">
                Manage Entries →
              </div>
            </AppLink>
          );
        })}
      </div>

      {/* Profile & Desktop Map quick access */}
      <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] flex items-center justify-center font-bold font-mono">
            SP
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
              Desktop Map, Profile &amp; Contact Targets
            </h3>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8]">
              Inspect all 11 home-screen icons and dock tiles, or update ABOUT.TXT, Outlook EMAIL ME, GitHub, and LinkedIn links.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AppLink
            href="/admin/appearance"
            className="inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors"
          >
            <span>Appearance &amp; UI</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </AppLink>
          <AppLink
            href="/admin/desktop"
            className="inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors"
          >
            <span>Desktop Icons</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </AppLink>
          <AppLink
            href="/admin/profile"
            className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            <User className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </AppLink>
        </div>
      </div>
    </div>
  );
}
