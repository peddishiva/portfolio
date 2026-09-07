import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { Users, Camera, Flame, Check } from 'lucide-react';
import { PortfolioData } from '../types';

interface LeadershipProps {
  community?: PortfolioData['community'];
}

export const Leadership: React.FC<LeadershipProps> = ({ community: propCommunity }) => {
  const community = propCommunity || portfolioData.community;

  return (
    <section
      id="community"
      className="py-20 lg:py-28 border-b border-[#D8D8D5] dark:border-[#333333] relative bg-[#F5F5F2] dark:bg-[#111111] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {community.sectionLabel}
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#111111] dark:text-[#F5F5F2] mt-2">
              {community.headline}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 05 // COMMUNITY ]
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Leadership Card */}
          <div className="lg:col-span-7 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 sm:p-8 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#D8D8D5] dark:border-[#333333]">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2]">
                    {community.leadTitle}
                  </span>
                </div>
                <span className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8]">
                  {community.period}
                </span>
              </div>

              <div className="space-y-1 mb-6">
                <h3 className="font-sans text-xl font-bold text-[#111111] dark:text-[#F5F5F2]">
                  {community.leadRole}
                </h3>
                <p className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8]">
                  {community.organization}
                </p>
              </div>

              <ul className="space-y-3 mb-6">
                {(community.accomplishments || []).map((item, idx) => (
                  <li
                    key={idx}
                    className="font-sans text-sm sm:text-base text-[#111111] dark:text-[#F5F5F2] flex items-start gap-2.5 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-1 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#D8D8D5] dark:border-[#333333] flex flex-wrap gap-2">
              {(community.scopeChips || []).map((chip, cIdx) => (
                <span
                  key={cIdx}
                  className="font-mono text-xs px-2.5 py-1 bg-[#E8E8E5] dark:bg-[#202020] text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          {/* Hackathon & Collaborative Initiatives */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* KLH 24hr Hackathon Card */}
            {community.hackathonHighlight && (
              <div className="border border-[#111111] dark:border-[#F5F5F2] bg-white dark:bg-[#181818] p-6 sm:p-7 relative shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-500" />
                    COMMUNITY HIGHLIGHTS
                  </span>
                  <span className="font-mono text-[10px] bg-[#111111] dark:bg-[#F5F5F2] text-[#F5F5F2] dark:text-[#111111] px-2 py-0.5 font-semibold">
                    24-HOUR SPRINT
                  </span>
                </div>

                <h4 className="font-sans text-lg font-bold text-[#111111] dark:text-[#F5F5F2]">
                  {community.hackathonHighlight.title}
                </h4>
                <div className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] mt-0.5 mb-3">
                  {community.hackathonHighlight.date} · {community.hackathonHighlight.event}
                </div>

                <p className="font-sans text-sm text-[#666666] dark:text-[#A8A8A8] leading-relaxed mb-4">
                  {community.hackathonHighlight.description}
                </p>

                <div className="pt-3 border-t border-dashed border-[#D8D8D5] dark:border-[#333333] flex flex-col gap-1">
                  <div className="font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8] uppercase">
                    Project Developed:
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#111111] dark:text-[#F5F5F2]">
                    {community.hackathonHighlight.project}
                  </div>
                  <div className="font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-1">
                    Role: {community.hackathonHighlight.role}
                  </div>
                </div>
              </div>
            )}

            {/* Culture / Philosophy Box */}
            <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 shadow-xs">
              <div className="flex items-center gap-2 font-mono text-xs text-[#666666] dark:text-[#A8A8A8] uppercase mb-2">
                <Users className="w-3.5 h-3.5 text-[#111111] dark:text-[#F5F5F2]" />
                <span>COLLABORATIVE CULTURE</span>
              </div>
              <p className="font-sans text-sm text-[#666666] dark:text-[#A8A8A8] leading-relaxed">
                Strong engineering is forged in collaboration. Whether coordinating technical teams, recording production media, or troubleshooting bugs during overnight hackathons, open communication delivers resilient software.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
