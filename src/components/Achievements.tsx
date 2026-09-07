import React, { useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { Trophy, Languages, CheckCircle2 } from 'lucide-react';

export const Achievements: React.FC = () => {
  const { signals, personal } = portfolioData;
  const [selectedCredential, setSelectedCredential] = useState<string | null>(null);
  const mailtoUrl = `mailto:${personal.email}?subject=${encodeURIComponent('Request for Access to Certifications & Credentials')}&body=${encodeURIComponent('Hello Shiva,\n\nI would like to request access to your certifications and credentials.\n\nThank you.')}`;

  return (
    <section
      id="signals"
      className="py-20 lg:py-28 border-b border-[#D8D8D5] dark:border-[#333333] relative bg-[#F5F5F2] dark:bg-[#111111] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {signals.sectionLabel}
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#111111] dark:text-[#F5F5F2] mt-2">
              {signals.headline}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 06 // CERTIFICATIONS ]
          </span>
        </div>

        {signals.legendTier && (
          <div className="mt-8 border-2 border-[#111111] dark:border-[#333333] bg-[#111111] text-[#F5F5F2] dark:bg-[#181818] p-6 sm:p-8 relative overflow-hidden shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 relative z-10 pb-4 border-b border-[#2A2A2A] dark:border-[#333333]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-400">
                  FEATURED RECOGNITION //
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-amber-400/20 text-amber-300 border border-amber-400/40 uppercase font-semibold">
                  {signals.legendTier.cohort}
                </span>
              </div>
              <a href="https://lnkd.in/p/dZuvgY8h" target="_blank" rel="noopener noreferrer" aria-label="View Google Cloud Arcade recognition on LinkedIn in a new tab" className="font-mono text-[10px] text-amber-400 hover:text-amber-300 uppercase tracking-widest border border-amber-400/40 hover:border-amber-400 px-2.5 py-0.5 transition-colors cursor-pointer bg-amber-400/10 hover:bg-amber-400/20">
                [ VIEW ]
              </a>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mt-5 relative z-10">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-sans text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F2]">
                  {signals.legendTier.title}
                </h3>
                <span className="font-mono text-sm sm:text-base font-bold text-amber-400 uppercase tracking-widest">
                  [{signals.legendTier.tier}]
                </span>
                </div>

                <p className="font-sans text-sm sm:text-base text-[#CCCCCC] dark:text-[#A8A8A8] leading-relaxed">
                {signals.legendTier.description}
                </p>
              </div>

              <div className="flex flex-col items-start lg:items-end font-mono text-xs text-[#A8A8A8] border-t lg:border-t-0 lg:border-l border-[#2A2A2A] dark:border-[#333333] pt-4 lg:pt-0 lg:pl-6 shrink-0 space-y-2">
                <div className="flex items-center gap-1.5 text-[#F5F5F2] font-bold">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span className="uppercase">LEGEND TIER ACHIEVER</span>
                </div>
                <div>ISSUED BY: <span className="text-[#F5F5F2]">{signals.legendTier.issuer}</span></div>
                <div className="text-[10px] text-amber-400 font-semibold tracking-wider uppercase flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />VERIFIED CLOUD SKILLS</div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {signals.credentials.map((cred, idx) => {
            const selected = selectedCredential === cred.id;
            return selected ? (
              <button key={cred.id} type="button" onClick={() => setSelectedCredential(null)} className="col-span-1 md:col-span-2 text-left border-2 border-[#111111] dark:border-[#333333] bg-[#111111] text-[#F5F5F2] dark:bg-[#181818] p-6 sm:p-8 shadow-lg animate-fadeIn focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2A2A2A]"><span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-400">FEATURED RECOGNITION // {cred.featuredLabel || cred.organization || cred.issuer}</span><span className="font-mono text-[10px] text-[#A8A8A8] uppercase">[ COLLAPSE ]</span></div>
                <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6"><div><h3 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tighter">{cred.number || (idx + 1).toString().padStart(2, '0')}. {cred.title}</h3><p className="mt-3 font-sans text-sm sm:text-base text-[#CCCCCC]">{cred.description}</p></div><div className="font-mono text-xs text-[#A8A8A8] shrink-0"><div className="text-[#F5F5F2] font-bold">{cred.badge || 'VERIFIED CREDENTIAL'}</div><div className="mt-2">ISSUED BY: {cred.issuedBy || cred.organization || cred.issuer}</div></div></div>
              </button>
            ) : (
            <button key={cred.id} type="button" onClick={() => setSelectedCredential(cred.id)} aria-expanded={false} aria-label={`${cred.title} issued by ${cred.organization || cred.issuer}. Click to expand details.`} className="group relative border bg-white dark:bg-[#181818] p-4 sm:p-5 flex items-start sm:items-center justify-between gap-3 sm:gap-4 transition-all duration-200 cursor-pointer select-none border-[#D8D8D5] dark:border-[#333333] hover:border-[#111111] dark:hover:border-[#F5F5F2] hover:scale-[1.02] hover:shadow-md hover:z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5F5F2]">
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] group-hover:text-[#111111] dark:group-hover:text-[#F5F5F2] transition-colors mt-0.5">
                  {cred.number || (idx + 1).toString().padStart(2, '0')}.
                </span>
                <div>
                  <h4 className="font-sans text-sm sm:text-base font-bold text-[#111111] dark:text-[#F5F5F2] leading-snug">
                    {cred.title}
                  </h4>
                  <div className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
                    {cred.organization || cred.issuer}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 border border-[#D8D8D5] dark:border-[#333333] text-[#666666] dark:text-[#A8A8A8] bg-[#E8E8E5] dark:bg-[#202020]">
                  {cred.source || 'CREDENTIAL'}
                </span>
              </div>
            </button>
            );
          })}
        </div>

        <div className="mt-8 sm:mt-10 flex"><a href={mailtoUrl} className="inline-flex items-center justify-center font-mono text-xs sm:text-sm font-bold uppercase tracking-wider px-5 py-3.5 border border-[#111111] dark:border-[#F5F5F2] bg-white dark:bg-[#181818] text-[#111111] dark:text-[#F5F5F2] hover:bg-[#111111] hover:text-[#F5F5F2] dark:hover:bg-[#F5F5F2] dark:hover:text-[#111111] transition-all">CREDENTIAL AVAILABLE UPON REQUEST</a></div>

        {/* Languages Section */}
        <div className="mt-12 pt-8 border-t border-[#D8D8D5] dark:border-[#333333]">
          <div className="flex items-center gap-2 mb-6">
            <Languages className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
            <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#111111] dark:text-[#F5F5F2]">
              // LANGUAGE PROFICIENCY
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {signals.languages.map((lang, lIdx) => (
              <div
                key={lIdx}
                className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-4 shadow-xs"
              >
                <div className="font-sans text-sm sm:text-base font-bold text-[#111111] dark:text-[#F5F5F2]">
                  {lang.name}
                </div>
                <div className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
                  {lang.proficiency}
                </div>
                <div className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] mt-0.5">
                  {lang.level}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
