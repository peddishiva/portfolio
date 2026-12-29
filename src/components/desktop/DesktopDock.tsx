'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import {
  Award,
  Briefcase,
  FolderOpen,
  RotateCcw,
  User,
} from 'lucide-react';
import type { DockConfig } from '@/types';
import { getOrderedVisibleDockIds } from '@/lib/siteSettings';
import type {
  DesktopWindowKind,
  DesktopWindowState,
  LaunchOriginRect,
} from '@/lib/desktopLayout';

interface DesktopDockProps {
  openKinds: Set<DesktopWindowKind>;
  minimizedWindows: DesktopWindowState[];
  githubUrl: string;
  linkedinUrl: string;
  dockConfig?: DockConfig;
  onOpenWindow: (
    kind: DesktopWindowKind,
    title: string,
    refId?: string,
    originRect?: LaunchOriginRect
  ) => void;
  onRestoreWindow: (id: string) => void;
  onResetIcons: () => void;
}

interface DockButtonProps {
  label: string;
  active?: boolean;
  onClick?: (originRect?: LaunchOriginRect) => void;
  bounceOnClick?: boolean;
  href?: string;
  external?: boolean;
  className?: string;
  hideOnMobile?: boolean;
  dataDockKind?: DesktopWindowKind;
  dataDockWindow?: string;
  dataMinimizeTarget?: boolean;
  children: React.ReactNode;
}

/** Authentic macOS glossy GitHub Octocat icon */
const MacGitHubIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full rounded-[10px]" aria-hidden="true">
    <defs>
      <linearGradient id="macGhBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#32383F" />
        <stop offset="48%" stopColor="#1B1F24" />
        <stop offset="100%" stopColor="#0D1117" />
      </linearGradient>
      <linearGradient id="macGhSheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="14" fill="url(#macGhBg)" />
    <path d="M0 0h64v26C48 31 16 31 0 26Z" fill="url(#macGhSheen)" />
    <path
      fill="#FFFFFF"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M32 12c-11.05 0-20 8.95-20 20 0 8.84 5.73 16.34 13.68 18.99 1 .18 1.37-.43 1.37-.96 0-.48-.02-1.74-.03-3.41-5.56 1.21-6.74-2.68-6.74-2.68-.91-2.31-2.22-2.92-2.22-2.92-1.82-1.24.14-1.22.14-1.22 2.01.14 3.06 2.06 3.06 2.06 1.79 3.06 4.68 2.18 5.82 1.66.18-1.29.7-2.18 1.27-2.68-4.44-.5-9.11-2.22-9.11-9.88 0-2.18.78-3.97 2.06-5.36-.21-.5-.89-2.54.2-5.29 0 0 1.68-.54 5.5 2.05a19.1 19.1 0 0 1 10.02 0c3.82-2.59 5.5-2.05 5.5-2.05 1.09 2.75.41 4.79.2 5.29 1.28 1.39 2.06 3.18 2.06 5.36 0 7.68-4.68 9.37-9.13 9.87.72.62 1.36 1.84 1.36 3.7 0 2.67-.02 4.82-.02 5.48 0 .53.36 1.15 1.38.96C46.28 48.33 52 40.84 52 32c0-11.05-8.95-20-20-20Z"
    />
  </svg>
);

/** Authentic macOS glossy LinkedIn icon */
const MacLinkedInIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full rounded-[10px]" aria-hidden="true">
    <defs>
      <linearGradient id="macInBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2692E8" />
        <stop offset="52%" stopColor="#0A66C2" />
        <stop offset="100%" stopColor="#074B8F" />
      </linearGradient>
      <linearGradient id="macInSheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="14" fill="url(#macInBg)" />
    <path d="M0 0h64v25C48 31 16 31 0 25Z" fill="url(#macInSheen)" />
    <path
      fill="#FFFFFF"
      d="M19.8 25.4h6.35v20.4H19.8V25.4Zm3.18-10.16a3.68 3.68 0 1 1 0 7.36 3.68 3.68 0 0 1 0-7.36ZM30.14 25.4h6.08v2.79h.09c.85-1.6 2.91-3.29 6-3.29 6.41 0 7.6 4.22 7.6 9.7v11.2h-6.34v-9.93c0-2.37-.04-5.41-3.3-5.41-3.3 0-3.81 2.58-3.81 5.24v10.1h-6.32V25.4Z"
    />
  </svg>
);

/** Authentic macOS Apple Mail sky-blue glossy squircle with 3D satin envelope */
const MacMailIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full rounded-[10px]" aria-hidden="true">
    <defs>
      <linearGradient id="macMailBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#56C9FF" />
        <stop offset="48%" stopColor="#1E88F6" />
        <stop offset="100%" stopColor="#0C5EE8" />
      </linearGradient>
      <linearGradient id="macMailSheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="macEnvBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E6EEF8" />
      </linearGradient>
      <linearGradient id="macEnvFlap" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#F1F6FC" />
      </linearGradient>
      <filter id="macEnvShadow" x="-15%" y="-15%" width="130%" height="145%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#043A96" floodOpacity="0.36" />
      </filter>
    </defs>
    <rect width="64" height="64" rx="14" fill="url(#macMailBg)" />
    <path d="M0 0h64v24C46 30 18 30 0 24Z" fill="url(#macMailSheen)" />
    <g filter="url(#macEnvShadow)">
      <rect x="11" y="18" width="42" height="29" rx="3.2" fill="url(#macEnvBody)" />
      {/* Bottom left & right inner envelope folds */}
      <path d="M12.2 45.8 26.8 31.8M51.8 45.8 37.2 31.8" stroke="#C6D6EA" strokeWidth="1.25" strokeLinecap="round" />
      {/* Flap shadow underneath */}
      <path d="M12.4 19.6 32 36.2 51.6 19.6" fill="none" stroke="#B7CAE3" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Crisp top triangular flap */}
      <path
        d="M12.2 19.2c.4-.7 1.1-1.2 2-1.2h35.6c.9 0 1.6.5 2 1.2L33.8 34.4a2.8 2.8 0 0 1-3.6 0L12.2 19.2Z"
        fill="url(#macEnvFlap)"
      />
    </g>
  </svg>
);

/** Authentic glossy macOS icon featuring the iconic n8n branching node-graph symbol */
const MacN8nIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-full h-full rounded-[10px]" aria-hidden="true">
    <defs>
      <linearGradient id="macN8nBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2A121C" />
        <stop offset="52%" stopColor="#180A11" />
        <stop offset="100%" stopColor="#0E060A" />
      </linearGradient>
      <linearGradient id="macN8nSheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="macN8nMark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF6D5A" />
        <stop offset="100%" stopColor="#EA4B71" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="14" fill="url(#macN8nBg)" />
    <path d="M0 0h64v25C48 31 16 31 0 25Z" fill="url(#macN8nSheen)" />
    {/* Iconic n8n workflow connector curves */}
    <path
      d="M15.5 34h10.5M34 34c4 0 4.5-11 9.5-11h3.5M34 34c4 0 4.5 11 9.5 11"
      fill="none"
      stroke="url(#macN8nMark)"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Open circular workflow nodes */}
    <circle cx="11.5" cy="34" r="4.2" fill="#180A11" stroke="url(#macN8nMark)" strokeWidth="3.1" />
    <circle cx="30" cy="34" r="4.2" fill="#180A11" stroke="url(#macN8nMark)" strokeWidth="3.1" />
    <circle cx="51" cy="23" r="4.2" fill="#180A11" stroke="url(#macN8nMark)" strokeWidth="3.1" />
    <circle cx="47.5" cy="45" r="4.2" fill="#180A11" stroke="url(#macN8nMark)" strokeWidth="3.1" />
  </svg>
);

const DockItem: React.FC<DockButtonProps> = ({
  label,
  active,
  onClick,
  bounceOnClick = false,
  href,
  external,
  className = '',
  hideOnMobile = false,
  dataDockKind,
  dataDockWindow,
  dataMinimizeTarget,
  children,
}) => {
  const magRef = useRef<HTMLDivElement | null>(null);
  const bounceRef = useRef<HTMLButtonElement | null>(null);

  const sharedClass = `group relative flex items-center justify-center shrink-0 w-9 h-9 min-[390px]:w-10 min-[390px]:h-10 sm:w-[42px] sm:h-[42px] rounded-[10px] origin-bottom transition-[box-shadow,filter] duration-150 ease-out active:scale-95 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] shadow-[0_3px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.34)] will-change-transform ${className}`;

  const tooltip = (
    <span className="pointer-events-none hidden sm:block absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 group-hover:translate-y-0 group-focus-visible:translate-y-0 px-2.5 py-[3px] rounded-[6px] bg-[#1D1D1F]/88 backdrop-blur-md text-white font-sans text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_4px_12px_rgba(0,0,0,0.22)]">
      {label}
    </span>
  );

  const indicator = active ? (
    <span
      aria-hidden="true"
      className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-[4px] h-[4px] rounded-full bg-[#18181B]/80"
    />
  ) : null;

  const wrapperClass = hideOnMobile ? 'hidden sm:flex relative' : 'flex relative';

  const triggerBounce = () => {
    const el = bounceRef.current;
    if (!el || !bounceOnClick) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.remove('mac-dock-bounce');
    void el.offsetWidth;
    el.classList.add('mac-dock-bounce');
  };

  if (href && external) {
    return (
      <div className={wrapperClass}>
        <div ref={magRef} data-dock-mag="true" className="origin-bottom will-change-transform">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={sharedClass}
          >
            {tooltip}
            {children}
          </a>
        </div>
        {indicator}
      </div>
    );
  }

  return (
    <div
      className={wrapperClass}
      data-dock-kind={dataDockKind}
      data-dock-window={dataDockWindow}
      data-dock-minimize-target={dataMinimizeTarget ? 'true' : undefined}
    >
      <div ref={magRef} data-dock-mag="true" className="origin-bottom will-change-transform">
        <button
          ref={bounceRef}
          type="button"
          onAnimationEnd={(e) => {
            e.currentTarget.classList.remove('mac-dock-bounce');
          }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            triggerBounce();
            onClick?.({ left: r.left, top: r.top, width: r.width, height: r.height });
          }}
          aria-label={label}
          className={sharedClass}
        >
          {tooltip}
          {children}
        </button>
      </div>
      {indicator}
    </div>
  );
};

const DockDivider: React.FC<{ hideOnMobile?: boolean }> = ({ hideOnMobile = false }) => (
  <span
    aria-hidden="true"
    className={`w-[1px] h-7 bg-black/15 mx-[3px] shrink-0 ${
      hideOnMobile ? 'hidden sm:block' : ''
    }`}
  />
);

export const DesktopDock: React.FC<DesktopDockProps> = ({
  openKinds,
  minimizedWindows,
  githubUrl,
  linkedinUrl,
  dockConfig,
  onOpenWindow,
  onRestoreWindow,
  onResetIcons,
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerXRef = useRef<number | null>(null);

  const applyMagnification = useCallback(() => {
    rafRef.current = null;
    const nav = navRef.current;
    if (!nav) return;

    const nodes = Array.from(nav.querySelectorAll<HTMLElement>('[data-dock-mag="true"]'));
    const pointerX = pointerXRef.current;

    if (pointerX === null) {
      for (const el of nodes) {
        el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
      }
      return;
    }

    const radius = 128; // Authentic macOS neighbor influence radius (px)
    const maxScale = 1.44;
    const maxLift = 13;

    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      // Use horizontal center of un-transformed parent slot for rock-steady wave
      const slot = el.parentElement;
      const slotRect = slot ? slot.getBoundingClientRect() : rect;
      const center = slotRect.left + slotRect.width / 2;
      const dist = Math.abs(pointerX - center);

      if (dist < radius) {
        const t = dist / radius;
        const influence = (Math.cos(t * Math.PI) + 1) * 0.5;
        const scale = 1 + (maxScale - 1) * influence;
        const lift = maxLift * influence;
        el.style.transition = 'transform 55ms ease-out';
        el.style.transform = `translate3d(0, ${-lift.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      } else {
        el.style.transition = 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = 'translate3d(0, 0, 0) scale(1)';
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleDockPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pointerXRef.current = e.clientX;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(applyMagnification);
    }
  };

  const handleDockPointerLeave = () => {
    pointerXRef.current = null;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(applyMagnification);
    }
  };

  const visibleIds = getOrderedVisibleDockIds(dockConfig);
  const stackIds = ['stack-py', 'stack-nl', 'stack-fs', 'stack-n8n'];
  const appIds = ['app-projects', 'app-about', 'app-experience', 'app-credentials'];
  const socialIds = ['social-github', 'social-linkedin', 'app-mail'];
  const hasUtil = visibleIds.includes('util-tidy');

  const renderDockNode = (id: string) => {
    switch (id) {
      case 'stack-py':
        return (
          <DockItem
            key={id}
            label="Python & AI Core"
            hideOnMobile
            bounceOnClick={!openKinds.has('toolkit')}
            dataDockKind="toolkit"
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-1', rect)}
            className="bg-gradient-to-b from-[#061844] to-[#020B24] border border-[#1E3A8A] text-[#38BDF8] font-sans font-extrabold text-[15px] tracking-tight"
          >
            Py
          </DockItem>
        );
      case 'stack-nl':
        return (
          <DockItem
            key={id}
            label="NLP & Applied AI"
            hideOnMobile
            bounceOnClick={!openKinds.has('toolkit')}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-2', rect)}
            className="bg-gradient-to-b from-[#210A46] to-[#110426] border border-[#5B21B6] text-[#C084FC] font-sans font-extrabold text-[15px] tracking-tight"
          >
            Nl
          </DockItem>
        );
      case 'stack-fs':
        return (
          <DockItem
            key={id}
            label="Full-Stack & APIs"
            hideOnMobile
            bounceOnClick={!openKinds.has('toolkit')}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-3', rect)}
            className="bg-gradient-to-b from-[#052E2B] to-[#021917] border border-[#0F766E] text-[#2DD4BF] font-sans font-extrabold text-[15px] tracking-tight"
          >
            Fs
          </DockItem>
        );
      case 'stack-n8n':
        return (
          <DockItem
            key={id}
            label="Automation & n8n"
            hideOnMobile
            bounceOnClick={!openKinds.has('toolkit')}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-4', rect)}
            className="overflow-hidden bg-[#180A11] border border-[#EA4B71]/40"
          >
            <MacN8nIcon />
          </DockItem>
        );
      case 'app-projects':
        return (
          <DockItem
            key={id}
            label="Projects"
            bounceOnClick={!openKinds.has('projects-index')}
            dataDockKind="projects-index"
            active={openKinds.has('projects-index') || openKinds.has('project')}
            onClick={(rect) => onOpenWindow('projects-index', 'PROJECTS', undefined, rect)}
            className="bg-gradient-to-b from-[#5AC8FA] to-[#007AFF] text-white"
          >
            <FolderOpen className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px]" strokeWidth={2} />
          </DockItem>
        );
      case 'app-about':
        return (
          <DockItem
            key={id}
            label="About Me"
            bounceOnClick={!openKinds.has('about')}
            dataDockKind="about"
            active={openKinds.has('about')}
            onClick={(rect) => onOpenWindow('about', 'ABOUT ME', undefined, rect)}
            className="bg-gradient-to-b from-[#FFE680] via-[#F7CE46] to-[#E5B822] text-[#1C1917]"
          >
            <User className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px]" strokeWidth={2.1} />
          </DockItem>
        );
      case 'app-experience':
        return (
          <DockItem
            key={id}
            label="Experience"
            bounceOnClick={!openKinds.has('experience')}
            dataDockKind="experience"
            active={openKinds.has('experience')}
            onClick={(rect) => onOpenWindow('experience', 'EXPERIENCE', undefined, rect)}
            className="bg-gradient-to-b from-[#4ADE80] to-[#16A34A] text-white"
          >
            <Briefcase className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" strokeWidth={2} />
          </DockItem>
        );
      case 'app-credentials':
        return (
          <DockItem
            key={id}
            label="Credentials"
            bounceOnClick={!openKinds.has('credentials')}
            dataDockKind="credentials"
            active={openKinds.has('credentials')}
            onClick={(rect) => onOpenWindow('credentials', 'CREDENTIALS & RECOGNITION', undefined, rect)}
            className="bg-gradient-to-b from-[#FBBF24] to-[#C2410C] text-white"
          >
            <Award className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" strokeWidth={2} />
          </DockItem>
        );
      case 'social-github':
        return (
          <DockItem key={id} label="GitHub" href={githubUrl} external className="overflow-hidden bg-[#161B22]">
            <MacGitHubIcon />
          </DockItem>
        );
      case 'social-linkedin':
        return (
          <DockItem
            key={id}
            label="LinkedIn"
            href={linkedinUrl}
            external
            hideOnMobile
            className="overflow-hidden bg-[#0A66C2]"
          >
            <MacLinkedInIcon />
          </DockItem>
        );
      case 'app-mail':
        return (
          <DockItem
            key={id}
            label="Mail Me"
            bounceOnClick={!openKinds.has('contact')}
            dataDockKind="contact"
            active={openKinds.has('contact')}
            onClick={(rect) => onOpenWindow('contact', 'GET IN TOUCH', undefined, rect)}
            className="overflow-hidden bg-[#1E88F6]"
          >
            <MacMailIcon />
          </DockItem>
        );
      default:
        return null;
    }
  };

  const orderedStack = visibleIds.filter((id) => stackIds.includes(id));
  const orderedApps = visibleIds.filter((id) => appIds.includes(id));
  const orderedSocial = visibleIds.filter((id) => socialIds.includes(id));

  return (
    <nav
      ref={navRef}
      aria-label="Portfolio Dock"
      onPointerMove={handleDockPointerMove}
      onPointerLeave={handleDockPointerLeave}
      style={{
        boxShadow:
          '0 16px 40px rgba(0, 0, 0, 0.16), 0 2px 6px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.8), inset 0 -1px 0 rgba(0, 0, 0, 0.07)',
      }}
      className="mac-dock-arrive fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-[80] max-w-[calc(100vw-16px)] px-2 sm:px-3.5 py-2 sm:py-[9px] rounded-[20px] bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border border-white/65 flex items-center gap-[5px] sm:gap-[9px]"
    >
      {/* Core Stack App Squircles */}
      {orderedStack.map((id) => renderDockNode(id))}
      {orderedStack.length > 0 && orderedApps.length > 0 && <DockDivider hideOnMobile />}

      {/* macOS App Style Portfolio Icons */}
      {orderedApps.map((id) => renderDockNode(id))}
      {orderedSocial.length > 0 && (orderedApps.length > 0 || orderedStack.length > 0) && (
        <DockDivider />
      )}

      {/* Authentic MacBook-style Social & Mail Icons */}
      {orderedSocial.map((id) => renderDockNode(id))}

      {/* Minimized Windows Tray (just like macOS Dock right section) */}
      {minimizedWindows.length > 0 && (
        <>
          <DockDivider />
          <div className="flex items-center gap-[5px] sm:gap-[9px] max-w-[116px] sm:max-w-none overflow-x-auto no-scrollbar">
            {minimizedWindows.map((win) => (
              <DockItem
                key={win.id}
                label={`Restore ${win.title}`}
                dataDockWindow={win.id}
                onClick={() => onRestoreWindow(win.id)}
                className="bg-gradient-to-b from-[#FFFFFF] to-[#EAEAEF] border border-black/15 p-0 overflow-hidden"
              >
                <div className="w-full h-full flex flex-col">
                  <div className="h-[10px] px-1 bg-[#F2F2F5] border-b border-black/10 flex items-center gap-[2px]">
                    <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#FF5F57]" />
                    <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#FEBC2E]" />
                    <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#28C840]" />
                  </div>
                  <div className="flex-1 flex flex-col items-center justify-center px-0.5 gap-[2px]">
                    <span className="font-mono text-[6px] font-semibold tracking-tight uppercase text-[#18181B] leading-none truncate w-full text-center">
                      {win.title.split(' ')[0]}
                    </span>
                    <span className="w-5 h-[2px] rounded-full bg-black/15" />
                    <span className="w-4 h-[2px] rounded-full bg-black/10" />
                  </div>
                </div>
              </DockItem>
            ))}
          </div>
        </>
      )}

      {hasUtil && (
        <>
          <DockDivider hideOnMobile />
          <DockItem
            label="Tidy Desktop"
            hideOnMobile
            dataMinimizeTarget
            onClick={onResetIcons}
            className="bg-gradient-to-b from-[#FFFFFF] to-[#E5E5EA] text-[#18181B]"
          >
            <RotateCcw className="w-[17px] h-[17px]" strokeWidth={2} />
          </DockItem>
        </>
      )}
    </nav>
  );
};

