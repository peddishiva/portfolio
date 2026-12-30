'use client';

import React from 'react';
import type { DesktopArtworkVariant } from '@/lib/desktopLayout';

interface DesktopIconArtworkProps {
  variant: DesktopArtworkVariant;
  shape: 'square' | 'wide' | 'portrait';
  scale?: number;
}

const ARTWORK_BASE_DIMENSIONS: Record<
  'square' | 'wide' | 'portrait',
  { w: number; h: number }
> = {
  square: { w: 60, h: 60 },
  wide: { w: 106, h: 58 },
  portrait: { w: 60, h: 78 },
};

const DesktopIconArtworkInner: React.FC<{
  variant: DesktopArtworkVariant;
  shape: 'square' | 'wide' | 'portrait';
  fixedBaseSize?: boolean;
}> = ({ variant, shape, fixedBaseSize = false }) => {
  // Exact bychudy.com Finder thumbnail proportions: 60x60 square, 60x78 portrait, ~108x58 wide
  const sizeClass = fixedBaseSize
    ? shape === 'wide'
      ? 'w-[106px] h-[58px]'
      : shape === 'portrait'
      ? 'w-[60px] h-[78px]'
      : 'w-[60px] h-[60px]'
    : shape === 'wide'
    ? 'w-[94px] h-[54px] sm:w-[106px] sm:h-[58px]'
    : shape === 'portrait'
    ? 'w-[58px] h-[74px] sm:w-[60px] sm:h-[78px]'
    : 'w-[58px] h-[58px] sm:w-[60px] sm:h-[60px]';

  const baseFrame = `${sizeClass} relative overflow-hidden rounded-[2px] select-none pointer-events-none`;

  switch (variant) {
    case 'call-auditor':
      return (
        <div className={`${baseFrame} bg-[#0D0F14] flex flex-col justify-between p-1.5 text-white`}>
          <div className="flex items-center justify-between gap-1 whitespace-nowrap">
            <span className="font-mono text-[6px] tracking-[0.12em] text-zinc-400 leading-none">AUDIT · RAG</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
          </div>
          <div className="flex items-end gap-[2px] h-5 my-0.5">
            {[36, 72, 52, 95, 64, 42, 84, 58, 90, 48, 70, 34, 62, 78, 45].map((h, idx) => (
              <span
                key={idx}
                className="flex-1"
                style={{
                  height: `${h}%`,
                  background: idx >= 7 && idx <= 9 ? '#FB7185' : idx % 2 === 0 ? '#F4F4F5' : '#71717A',
                }}
              />
            ))}
          </div>
          <div className="flex items-center justify-between font-mono text-[6px] leading-none text-zinc-300">
            <span>SCORE</span>
            <span className="text-white font-semibold">88.4</span>
          </div>
        </div>
      );

    case 'career-advisor':
      return (
        <div className={`${baseFrame} bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0F172A] p-1.5 flex flex-col justify-between text-white`}>
          <div className="flex items-center justify-between gap-1 whitespace-nowrap">
            <span className="font-mono text-[6px] text-blue-100/85 leading-none">CV</span>
            <span className="font-mono text-[7px] font-bold leading-none">94%</span>
          </div>
          <div className="space-y-[3px] my-auto">
            <div className="h-[2px] w-3/4 bg-white/90" />
            <div className="h-[2px] w-full bg-blue-200/50" />
            <div className="h-[2px] w-4/5 bg-blue-200/40" />
          </div>
          <div className="flex items-end gap-[2px] h-3">
            <div className="flex-1 h-[55%] bg-blue-300/65" />
            <div className="flex-1 h-[78%] bg-blue-200/85" />
            <div className="flex-1 h-full bg-white" />
            <div className="flex-1 h-[68%] bg-blue-300/75" />
          </div>
        </div>
      );

    case 'simpbook':
      return (
        <div
          className={`${baseFrame} bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#9A3412] border border-amber-950/20 flex flex-col justify-between p-1.5 text-white`}
        >
          {/* Ledger spine strip */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[6px] bg-[#7C2D12]/80"
          />
          {/* Crimson bookmark tab */}
          <span
            aria-hidden="true"
            className="absolute top-0 right-2 w-[6px] h-[11px] bg-rose-600 rounded-b-[1px]"
          />
          <div className="relative z-10 pl-[5px] flex items-center justify-between whitespace-nowrap">
            <span className="font-mono text-[5.5px] tracking-[0.1em] text-amber-100 leading-none">
              KHATA
            </span>
          </div>
          <div className="relative z-10 pl-[5px] my-auto flex flex-col items-center justify-center rounded-[2px] bg-[#FFFDF7]/95 text-[#9A3412] py-1.5 px-1 shadow-[0_1px_2px_rgba(67,20,7,0.22)]">
            <span className="font-sans text-[19px] font-black leading-none tracking-tight">
              ₹
            </span>
            <div className="mt-1 w-full space-y-[2.5px]">
              <div className="h-[1.5px] w-full bg-amber-300/90" />
              <div className="h-[1.5px] w-3/4 bg-amber-200/90" />
            </div>
          </div>
          <div className="relative z-10 pl-[5px] flex items-center justify-between font-mono text-[5.5px] leading-none text-amber-100">
            <span>LEDGER</span>
            <span className="font-bold text-white">APP</span>
          </div>
        </div>
      );

    case 'job-radar':
      return (
        <div
          className={`${baseFrame} bg-gradient-to-br from-[#0F2430] via-[#0B1922] to-[#060E14] border border-emerald-400/20 flex flex-col justify-between p-1.5 text-white`}
        >
          <div className="flex items-center justify-between gap-1 whitespace-nowrap">
            <span className="font-mono text-[5.5px] tracking-[0.1em] text-emerald-300 leading-none">
              JOB · RADAR
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          </div>
          <div className="flex items-center gap-1.5 my-auto">
            <svg viewBox="0 0 40 40" className="w-7 h-7 shrink-0" aria-hidden="true">
              <circle cx="20" cy="20" r="17" fill="#10B981" fillOpacity="0.1" stroke="#34D399" strokeWidth="1" strokeOpacity="0.45" />
              <circle cx="20" cy="20" r="11" fill="none" stroke="#34D399" strokeWidth="1" strokeOpacity="0.6" />
              <circle cx="20" cy="20" r="5" fill="none" stroke="#6EE7B7" strokeWidth="1" strokeOpacity="0.7" />
              <path d="M20 20L20 3A17 17 0 0 1 34.7 11.5Z" fill="#34D399" fillOpacity="0.38" />
              <line x1="20" y1="20" x2="34.7" y2="11.5" stroke="#A7F3D0" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="29" cy="12" r="2.4" fill="#6EE7B7" />
              <circle cx="13" cy="27" r="1.8" fill="#34D399" />
              <circle cx="20" cy="20" r="2" fill="#FFFFFF" />
            </svg>
            <div className="flex-1 min-w-0 space-y-[3px]">
              <div className="h-[2.5px] w-full rounded-[1px] bg-emerald-300/80" />
              <div className="h-[2px] w-4/5 rounded-[1px] bg-white/45" />
              <div className="h-[2px] w-3/5 rounded-[1px] bg-emerald-400/50" />
            </div>
          </div>
          <div className="flex items-center justify-between font-mono text-[5.5px] leading-none text-emerald-100/80">
            <span>MONITOR</span>
            <span className="font-semibold text-emerald-300">LIVE</span>
          </div>
        </div>
      );

    case 'zunesha':
      return (
        <div
          className={`${baseFrame} bg-gradient-to-br from-[#6366F1] via-[#4338CA] to-[#1E1B4B] border border-indigo-200/20 flex flex-col justify-between p-1.5 text-white`}
        >
          <div className="flex items-center justify-between whitespace-nowrap">
            <span className="font-mono text-[5.5px] tracking-[0.1em] text-indigo-100 leading-none">
              FOCUS
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-200/90" />
          </div>
          <div className="my-auto flex items-center justify-center">
            <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
              <circle cx="24" cy="24" r="18" fill="#FFFFFF" fillOpacity="0.1" stroke="#E0E7FF" strokeWidth="1.2" strokeOpacity="0.55" />
              <path d="M16 12h16M16 36h16" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
              <path
                d="M18 13c0 5.5 6 8.2 6 11s-6 5.5-6 11h12c0-5.5-6-8.2-6-11s6-5.5 6-11H18Z"
                fill="#FFFFFF"
                fillOpacity="0.94"
              />
              <path d="M20 33.4h8c-.5-2.6-2.4-3.8-4-4.9-1.6 1.1-3.5 2.3-4 4.9Z" fill="#4338CA" />
            </svg>
          </div>
          <div className="flex items-center justify-between font-mono text-[5.5px] leading-none text-indigo-100">
            <span>ZUNESHA</span>
            <span className="font-semibold text-white">APP</span>
          </div>
        </div>
      );

    case 'autodevops':
      return (
        <div
          className={`${baseFrame} bg-gradient-to-br from-[#133243] via-[#0C212E] to-[#07131A] border border-cyan-300/20 flex flex-col justify-between p-1.5 text-white`}
        >
          <div className="flex items-center justify-between whitespace-nowrap">
            <span className="font-mono text-[5.5px] tracking-[0.08em] text-cyan-200 leading-none">
              CI · CD
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          </div>
          <div className="my-auto flex items-center justify-center">
            <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
              <polygon
                points="20,3 34,11 34,29 20,37 6,29 6,11"
                fill="#0EA5E9"
                fillOpacity="0.16"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M13 20a7 7 0 0 1 12-4.6M27 20a7 7 0 0 1-12 4.6"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <polygon points="26,12 27,17 21.5,15.5" fill="#38BDF8" />
              <polygon points="14,28 13,23 18.5,24.5" fill="#38BDF8" />
              <circle cx="20" cy="20" r="2.4" fill="#FFFFFF" />
            </svg>
          </div>
          <div className="flex items-center justify-between font-mono text-[5.5px] leading-none text-cyan-100/90">
            <span>n8n</span>
            <span className="font-semibold text-white">OPS</span>
          </div>
        </div>
      );

    case 'jarvis':
      return (
        <div className={`${baseFrame} bg-[#070912] flex items-center justify-center text-white`}>
          <svg viewBox="0 0 60 60" className="w-full h-full" aria-hidden="true">
            <defs>
              <radialGradient id="jarvisOrb2" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="1" />
                <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#070912" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="30" r="24" fill="url(#jarvisOrb2)" />
            <circle cx="30" cy="30" r="19" fill="none" stroke="#93C5FD" strokeWidth="0.8" strokeOpacity="0.4" strokeDasharray="3 3" />
            <circle cx="30" cy="30" r="13" fill="none" stroke="#60A5FA" strokeWidth="1" strokeOpacity="0.8" />
            <circle cx="30" cy="30" r="7" fill="none" stroke="#E0F2FE" strokeWidth="1.2" />
            <circle cx="30" cy="30" r="2.5" fill="#F0F9FF" />
          </svg>
        </div>
      );

    case 'fraud-detector':
      return (
        <div className={`${baseFrame} bg-[#F9F8F4] border border-black/10 p-1.5 flex flex-col justify-between text-[#111111]`}>
          <div className="flex items-center justify-between whitespace-nowrap">
            <span className="font-mono text-[6px] text-zinc-600 leading-none">F1 0.95</span>
            <span className="font-mono text-[6px] font-bold text-rose-600 leading-none">RISK</span>
          </div>
          <svg viewBox="0 0 100 38" className="w-full h-7" aria-hidden="true">
            <line x1="0" y1="30" x2="100" y2="30" stroke="#D4D4D8" strokeWidth="1" />
            <polyline
              fill="none"
              stroke="#18181B"
              strokeWidth="2"
              points="4,28 18,24 30,27 42,19 56,21 68,7 82,18 96,15"
            />
            <circle cx="68" cy="7" r="4" fill="#E11D48" />
          </svg>
          <div className="font-mono text-[5.5px] leading-none text-zinc-500 flex justify-between">
            <span>5 MODELS</span>
            <span>80/20</span>
          </div>
        </div>
      );

    case 'infosys':
      return (
        <div className={`${baseFrame} bg-[#004A8F] p-1.5 flex flex-col justify-between text-white`}>
          <span className="font-mono text-[6px] tracking-wider text-sky-200 leading-none">INFOSYS</span>
          <div className="font-sans text-[21px] font-extrabold leading-none tracking-tight">6.0</div>
          <span className="font-mono text-[5.5px] text-sky-100 leading-none">−95% TIME</span>
        </div>
      );

    case 'ecnodev':
      return (
        <div className={`${baseFrame} bg-[#0F261F] p-1.5 flex flex-col justify-between text-emerald-100`}>
          <div className="flex items-center justify-between font-mono text-[6px] leading-none text-emerald-300">
            <span>QA</span>
            <span>API</span>
          </div>
          <div className="grid grid-cols-3 gap-[3px] my-auto">
            {[1, 1, 1, 1, 0, 1, 1, 1, 1].map((ok, i) => (
              <div key={i} className={`h-2.5 ${ok ? 'bg-emerald-400/85' : 'bg-amber-300'}`} />
            ))}
          </div>
          <span className="font-mono text-[5.5px] leading-none text-emerald-200">SDET</span>
        </div>
      );

    case 'gdgoc':
      return (
        <div className={`${baseFrame} bg-white border border-black/12 p-1.5 flex flex-col justify-between text-[#111111]`}>
          <div className="flex items-center gap-[3px]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#EA4335]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#FBBC05]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#34A853]" />
          </div>
          <div className="font-sans text-[10.5px] font-extrabold leading-tight tracking-tight">
            GDGoC<br />LEAD
          </div>
          <span className="font-mono text-[5.5px] text-zinc-500 leading-none">20+ TEAMS</span>
        </div>
      );

    case 'hackathon':
      return (
        <div className={`${baseFrame} bg-[#141416] p-1.5 flex flex-col justify-between text-white`}>
          <span className="font-mono text-[6px] tracking-wider text-amber-300 leading-none">KLH · OCT 25</span>
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-sans text-[21px] font-black leading-none text-amber-400 tracking-tighter shrink-0">24H</span>
            <span className="font-mono text-[5.5px] text-zinc-200 leading-tight uppercase">
              Smart AI<br />Recruiter
            </span>
          </div>
        </div>
      );

    case 'arcade':
      return (
        <div className={`${baseFrame} bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#92400E] p-1.5 flex flex-col justify-between text-[#1C1917]`}>
          <span className="font-mono text-[5.5px] font-bold tracking-wider text-amber-950/80 leading-none">GCLOUD</span>
          <div className="font-sans text-[9.5px] font-black leading-tight uppercase">
            Legend<br />Tier
          </div>
          <span className="font-mono text-[5.5px] font-semibold text-amber-950 leading-none">2025</span>
        </div>
      );

    case 'gcp':
      return (
        <div className={`${baseFrame} bg-[#E8F1FD] border border-[#4285F4]/25 p-1 flex flex-col justify-between text-[#174EA6]`}>
          <span className="font-mono text-[5.5px] font-semibold leading-none px-0.5">CLOUD</span>
          <svg viewBox="0 0 60 34" className="w-full h-7" aria-hidden="true">
            <path
              d="M16 28h28a9 9 0 0 0 1-17.9A12 12 0 0 0 21 8a10 10 0 0 0-5 20Z"
              fill="#4285F4"
            />
            <text x="31" y="23" textAnchor="middle" fill="white" fontSize="11" fontWeight="800" fontFamily="sans-serif">
              ACE
            </text>
          </svg>
          <span className="font-mono text-[5.5px] text-[#174EA6]/80 leading-none px-0.5">2026</span>
        </div>
      );

    case 'oracle':
      return (
        <div className={`${baseFrame} bg-[#C74634] p-1.5 flex flex-col justify-between text-white`}>
          <span className="font-mono text-[5.5px] tracking-widest text-red-100 leading-none">CERT</span>
          <div className="font-sans text-[19px] font-extrabold leading-none tracking-tight">AI</div>
          <span className="font-mono text-[5.5px] tracking-wider text-white/90 leading-none">ORACLE</span>
        </div>
      );

    case 'nptel':
      return (
        <div className={`${baseFrame} bg-[#F5F2EC] border border-black/15 p-1.5 flex flex-col justify-between text-[#1C1917]`}>
          <span className="font-mono text-[5.5px] font-semibold text-amber-800 leading-none">IIT · 24</span>
          <div className="font-sans text-[14px] font-black leading-none tracking-tight">NLP</div>
          <span className="font-mono text-[5.5px] text-zinc-600 leading-none">NPTEL</span>
        </div>
      );

    case 'salesforce':
      return (
        <div className={`${baseFrame} bg-gradient-to-br from-[#0284C7] to-[#0369A1] p-1.5 flex flex-col justify-between text-white`}>
          <span className="font-mono text-[5.5px] text-sky-100 leading-none">SFDC</span>
          <div className="font-sans text-[9px] font-extrabold leading-tight uppercase">
            Agent<br />force
          </div>
          <span className="font-mono text-[5.5px] text-sky-200 leading-none">2025</span>
        </div>
      );

    case 'accenture':
      return (
        <div className={`${baseFrame} bg-[#460073] p-1.5 flex flex-col justify-between text-white`}>
          <span className="font-mono text-[5.5px] text-fuchsia-200 leading-none">2024</span>
          <div className="font-sans text-[22px] font-black leading-none text-[#E879F9]">&gt;</div>
          <span className="font-mono text-[5.5px] text-white/90 leading-none">GOLD</span>
        </div>
      );

    case 'supabase':
      return (
        <div className={`${baseFrame} bg-[#121212] p-1.5 flex flex-col justify-between text-white`}>
          <span className="font-mono text-[5.5px] text-zinc-400 leading-none">DB</span>
          <svg viewBox="0 0 24 24" className="w-6 h-6 mx-auto" aria-hidden="true">
            <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#3ECF8E" />
          </svg>
          <span className="font-mono text-[5.5px] text-emerald-300 leading-none">2024</span>
        </div>
      );

    case 'about':
      return (
        <div className={`${baseFrame} bg-[#FFFDF7] border border-black/14 p-1.5 flex flex-col justify-between text-[#18181B]`}>
          <div className="flex items-center justify-between border-b border-amber-300/80 pb-[3px]">
            <span className="font-mono text-[6px] font-semibold text-amber-800 leading-none">BIO</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          </div>
          <div className="space-y-[3px] my-auto">
            <div className="font-sans text-[16px] font-black leading-none tracking-tighter">SP</div>
            <div className="h-[1.5px] w-full bg-zinc-300" />
            <div className="h-[1.5px] w-4/5 bg-zinc-300" />
            <div className="h-[1.5px] w-full bg-zinc-200" />
          </div>
          <span className="font-mono text-[5.5px] text-zinc-500 leading-none">HYD</span>
        </div>
      );

    case 'toolkit':
      return (
        <div className={`${baseFrame} bg-[#141416] p-[5px] grid grid-cols-2 gap-[3px] text-white`}>
          <div className="rounded-[1px] bg-[#2563EB] flex items-center justify-center font-sans text-[8.5px] font-extrabold">
            Py
          </div>
          <div className="rounded-[1px] bg-[#7C3AED] flex items-center justify-center font-sans text-[8.5px] font-extrabold">
            NL
          </div>
          <div className="rounded-[1px] bg-[#0F766E] flex items-center justify-center font-sans text-[8.5px] font-extrabold">
            FS
          </div>
          <div className="rounded-[1px] bg-[#EA580C] flex items-center justify-center font-mono text-[6.5px] font-bold">
            n8n
          </div>
        </div>
      );

    case 'credentials':
      return (
        <div className={`${baseFrame} bg-[#F5F5F2] border border-black/14 p-1.5 flex flex-col justify-between text-[#111111]`}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[5.5px] text-zinc-500 leading-none">ARCHIVE</span>
            <span className="w-3 h-[1.5px] bg-[#111111]" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-sans text-[22px] font-black leading-none tracking-tighter">10</span>
            <span className="font-mono text-[6px] uppercase text-zinc-600 leading-tight">
              Verified<br />Certs
            </span>
          </div>
        </div>
      );

    case 'education':
      return (
        <div className={`${baseFrame} bg-[#F5F1E6] border border-stone-400/35 p-1.5 flex flex-col justify-between text-[#292524]`}>
          <span className="font-mono text-[5.5px] text-stone-600 leading-none">CMRIT</span>
          <div className="font-sans text-[12px] font-extrabold leading-none tracking-tight">
            7.63<span className="text-[7px] font-medium text-stone-500">/10</span>
          </div>
          <span className="font-mono text-[5.5px] text-stone-600 leading-none">2027</span>
        </div>
      );

    case 'languages':
      return (
        <div className={`${baseFrame} bg-[#111111] p-[4px] grid grid-cols-2 gap-[3px] text-white`}>
          <div className="flex items-center justify-center bg-white/12 font-sans text-[10px] font-bold">A</div>
          <div className="flex items-center justify-center bg-white/12 font-sans text-[10px] font-bold">తె</div>
          <div className="flex items-center justify-center bg-white/12 font-sans text-[10px] font-bold">अ</div>
          <div className="flex items-center justify-center bg-rose-500/90 font-sans text-[10px] font-bold">あ</div>
        </div>
      );

    case 'contact':
      return (
        <div className={`${baseFrame} bg-gradient-to-b from-[#56C9FF] via-[#1E88F6] to-[#0C5EE8] flex items-center justify-center p-1.5`}>
          <svg viewBox="0 0 64 46" className="w-full h-full drop-shadow-[0_2px_3px_rgba(4,58,150,0.35)]" aria-hidden="true">
            <rect x="4" y="6" width="56" height="34" rx="3.5" fill="#FFFFFF" />
            <path d="M5.6 38.6 24.4 22.8M58.4 38.6 39.6 22.8" stroke="#C6D6EA" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M5.6 7.8 32 27.6 58.4 7.8" fill="none" stroke="#B7CAE3" strokeWidth="2.2" strokeLinejoin="round" />
            <path
              d="M5.4 7.4C6 6.5 6.9 6 8 6h48c1.1 0 2 .5 2.6 1.4L34.2 25.8a3.6 3.6 0 0 1-4.4 0L5.4 7.4Z"
              fill="#F8FBFF"
            />
          </svg>
        </div>
      );
  }
};

export const DesktopIconArtwork: React.FC<DesktopIconArtworkProps> = ({
  variant,
  shape,
  scale = 1,
}) => {
  if (Math.abs(scale - 1) < 0.001) {
    return <DesktopIconArtworkInner variant={variant} shape={shape} />;
  }
  const base = ARTWORK_BASE_DIMENSIONS[shape];
  return (
    <div
      style={{
        width: `${Math.round(base.w * scale)}px`,
        height: `${Math.round(base.h * scale)}px`,
      }}
      className="relative overflow-hidden rounded-[2px] shrink-0"
    >
      <div
        style={{
          width: `${base.w}px`,
          height: `${base.h}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <DesktopIconArtworkInner variant={variant} shape={shape} fixedBaseSize />
      </div>
    </div>
  );
};
