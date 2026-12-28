'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { getClientPortfolioData } from '@/lib/data-client';
import { portfolioData as fallbackData } from '@/data/portfolioData';
import { buildDesktopItems, type DesktopItem } from '@/lib/desktopLayout';
import type { PortfolioData } from '@/types';
import { AppLink } from '@/components/NavigationContext';
import {
  ArrowUpRight,
  ExternalLink,
  FolderOpen,
  LayoutGrid,
  Loader2,
  Mail,
  Monitor,
  PanelsTopLeft,
  RotateCcw,
} from 'lucide-react';

function getEditorHrefForDesktopItem(item: DesktopItem): { href: string; targetLabel: string } {
  switch (item.kind) {
    case 'project':
      return { href: '/admin/projects', targetLabel: 'Project Detail Window' };
    case 'experience':
      return { href: '/admin/experience', targetLabel: 'Experience Window' };
    case 'credentials':
      return { href: '/admin/certifications', targetLabel: 'Credentials & Recognition Window' };
    case 'community':
      return {
        href: '/admin/leadership',
        targetLabel: item.refId === 'hackathon' ? 'Hackathon Highlight Card' : 'Leadership Window',
      };
    case 'education':
      return { href: '/admin/education', targetLabel: 'Education Window' };
    case 'toolkit':
      return { href: '/admin/skills', targetLabel: 'Tech Stack Window' };
    case 'languages':
      return { href: '/admin/languages', targetLabel: 'Languages Window' };
    case 'about':
      return { href: '/admin/profile', targetLabel: 'About Me Window (ABOUT.TXT)' };
    case 'contact':
      return { href: '/admin/profile', targetLabel: 'Outlook Web Compose Redirect' };
    default:
      return { href: '/admin/dashboard', targetLabel: 'Window Content' };
  }
}

export default function AdminDesktopMapPage() {
  const [data, setData] = useState<PortfolioData>(fallbackData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getClientPortfolioData()
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const desktopItems = useMemo(() => buildDesktopItems(data), [data]);
  const outlookTarget = useMemo(() => {
    const email = (data.contact.email || data.personal.email || '').trim();
    return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(email)}`;
  }, [data.contact.email, data.personal.email]);

  const dockTiles = useMemo(
    () => [
      {
        label: 'Py · Python & AI Core',
        slot: 'Stack Shortcut 1',
        destination: 'Tech Stack Window (Category 01)',
        href: '/admin/skills',
      },
      {
        label: 'Nl · NLP & Applied AI',
        slot: 'Stack Shortcut 2',
        destination: 'Tech Stack Window (Category 02)',
        href: '/admin/skills',
      },
      {
        label: 'Fs · Full-Stack & APIs',
        slot: 'Stack Shortcut 3',
        destination: 'Tech Stack Window (Category 03)',
        href: '/admin/skills',
      },
      {
        label: 'n8n · Automation & Workflows',
        slot: 'Stack Shortcut 4',
        destination: 'Tech Stack Window (Category 04)',
        href: '/admin/skills',
      },
      {
        label: `Projects (${data.projects.items.length})`,
        slot: 'App Tile',
        destination: 'All Engineering Projects Window',
        href: '/admin/projects',
      },
      {
        label: 'About Me',
        slot: 'App Tile',
        destination: 'About Me Window (Bio, Location, Availability)',
        href: '/admin/profile',
      },
      {
        label: `Experience (${data.experience.items.length})`,
        slot: 'App Tile',
        destination: 'Experience & Internships Window',
        href: '/admin/experience',
      },
      {
        label: `Credentials (${data.signals.credentials.length})`,
        slot: 'App Tile',
        destination: 'Credentials + Featured Honor Banner',
        href: '/admin/certifications',
      },
      {
        label: 'GitHub',
        slot: 'External Link',
        destination: data.personal.github,
        href: '/admin/profile',
      },
      {
        label: 'LinkedIn',
        slot: 'External Link',
        destination: data.personal.linkedin,
        href: '/admin/profile',
      },
      {
        label: 'Mail Me',
        slot: 'App Tile',
        destination: `In-app Get In Touch composer (${data.contact.email})`,
        href: '/admin/profile',
      },
      {
        label: 'Tidy Desktop',
        slot: 'Utility',
        destination: 'Resets dragged desktop icon coordinates',
        href: null,
      },
    ],
    [data]
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            <Monitor className="w-3.5 h-3.5" />
            <span>[ DESKTOP MAP // LIVE LAYOUT ]</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Desktop Icons & Dock Map
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            See exactly which admin section powers each home-screen icon, dock tile, and macOS window on the live website.
          </p>
        </div>

        <AppLink
          href="/"
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity self-start sm:self-auto"
        >
          <span>Open Live Desktop</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </AppLink>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
          Loading live desktop mapping...
        </div>
      ) : (
        <>
          {/* Home-Screen Icons Table */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" />
                <span>Home-Screen Icons ({desktopItems.length})</span>
              </h2>
              <span className="text-[10px] font-mono text-[#666666] dark:text-[#A8A8A8]">
                Click any row to edit its live source
              </span>
            </div>

            <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
              {desktopItems.map((item, idx) => {
                const { href, targetLabel } = getEditorHrefForDesktopItem(item);
                const isOutlook = item.kind === 'contact';
                return (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F9F9F7] dark:hover:bg-[#1D1D1D]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[10px] font-mono text-[#888888] w-5 text-right shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
                            {item.label}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 border border-[#D8D8D5] dark:border-[#333333] text-[#666666] dark:text-[#A8A8A8] uppercase">
                            {item.shape}
                          </span>
                          {isOutlook && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              <Mail className="w-2.5 h-2.5" />
                              <span>Outlook Web</span>
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-[#666666] dark:text-[#888888] truncate">
                          {targetLabel} · Position ({item.defaultPosition.x}%, {item.defaultPosition.y}%)
                        </div>
                      </div>
                    </div>

                    <AppLink
                      href={href}
                      className="inline-flex items-center gap-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333] px-3 py-1.5 hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors self-start sm:self-auto shrink-0"
                    >
                      <span>Edit Content</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </AppLink>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Dock Tiles */}
          <section className="space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
              <PanelsTopLeft className="w-4 h-4" />
              <span>Floating Dock Apps ({dockTiles.length})</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {dockTiles.map((tile) => (
                <div
                  key={tile.label}
                  className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888]">
                      {tile.slot}
                    </div>
                    <div className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2] mt-0.5 flex items-center gap-1.5">
                      {tile.href === null ? (
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <FolderOpen className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      )}
                      <span className="truncate">{tile.label}</span>
                    </div>
                    <p className="text-[11px] font-mono text-[#666666] dark:text-[#A8A8A8] mt-1 break-all">
                      {tile.destination}
                    </p>
                  </div>

                  {tile.href ? (
                    <AppLink
                      href={tile.href}
                      className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#111111] dark:text-[#F5F5F2] hover:underline pt-2 border-t border-[#EDEDEA] dark:border-[#262626]"
                    >
                      <span>Manage Source</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </AppLink>
                  ) : (
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#888888] pt-2 border-t border-[#EDEDEA] dark:border-[#262626]">
                      Built-in Client Action
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Direct Action Links Summary */}
          <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-5 space-y-2 text-xs">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
              EMAIL ME Desktop Icon Redirect Target
            </div>
            <div className="font-mono text-[#111111] dark:text-[#F5F5F2] break-all">
              {outlookTarget}
            </div>
            <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8]">
              Update the destination address in{' '}
              <AppLink href="/admin/profile" className="underline font-medium text-[#111111] dark:text-[#F5F5F2]">
                Profile &amp; Contact
              </AppLink>
              . Both the Outlook Web icon redirect and the in-app Mail Me dock window sync from that email automatically.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
