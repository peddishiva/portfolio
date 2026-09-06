import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { Trophy, Languages } from 'lucide-react';

export const Achievements: React.FC = () => {
  const { signals } = portfolioData;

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

        {/* Featured Legend Tier Showcase Banner */}
        <div className="mt-12 border-2 border-[#111111] dark:border-[#333333] bg-[#111111] text-[#F5F5F2] dark:bg-[#181818] p-6 sm:p-8 relative overflow-hidden shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-400">
                  FEATURED RECOGNITION //
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-amber-400/20 text-amber-300 border border-amber-400/40 uppercase font-semibold">
                  {signals.legendTier.cohort}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-sans text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F2]">
                  {signals.legendTier.title}
                </h3>
                <span className="font-mono text-sm sm:text-base font-bold text-amber-400 uppercase tracking-widest">
                  [{signals.legendTier.tier}]
                </span>
              </div>

              <p className="font-sans text-sm text-[#CCCCCC] dark:text-[#A8A8A8] max-w-2xl leading-relaxed">
                {signals.legendTier.description}
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end font-mono text-xs text-[#A8A8A8] border-t md:border-t-0 md:border-l border-[#333333] pt-4 md:pt-0 md:pl-6">
              <div className="flex items-center gap-1.5 text-[#F5F5F2] mb-1">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span className="font-bold">LEGEND TIER ACHIEVER</span>
              </div>
              <div>ISSUED BY: {signals.legendTier.issuer}</div>
              <div className="text-[10px] text-amber-400 mt-1 font-semibold">VERIFIED CLOUD SKILLS</div>
            </div>
          </div>
        </div>

        {/* Credentials Minimalist Editorial List */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
          {signals.credentials.map((cred, idx) => (
            <div
              key={cred.id}
              className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors group shadow-xs"
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] group-hover:text-[#111111] dark:group-hover:text-[#F5F5F2] transition-colors mt-0.5">
                  {(idx + 1).toString().padStart(2, '0')}.
                </span>
                <div>
                  <h4 className="font-sans text-sm sm:text-base font-bold text-[#111111] dark:text-[#F5F5F2] leading-snug">
                    {cred.title}
                  </h4>
                  <div className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
                    {cred.issuer}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 border border-[#D8D8D5] dark:border-[#333333] text-[#666666] dark:text-[#A8A8A8] bg-[#E8E8E5] dark:bg-[#202020]">
                  {cred.source}
                </span>
              </div>
            </div>
          ))}
        </div>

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
