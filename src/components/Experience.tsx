import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { Briefcase, Calendar, CheckCircle } from 'lucide-react';
import { PortfolioData } from '../types';

interface ExperienceProps {
  experience?: PortfolioData['experience'];
}

export const Experience: React.FC<ExperienceProps> = ({ experience: propExperience }) => {
  const experience = propExperience || portfolioData.experience;

  return (
    <section
      id="experience"
      className="py-20 lg:py-28 border-b border-[#D8D8D5] dark:border-[#333333] relative bg-[#F5F5F2] dark:bg-[#111111] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {experience.sectionLabel}
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#111111] dark:text-[#F5F5F2] mt-2">
              {experience.headline}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 04 // TIMELINE ]
          </span>
        </div>

        {/* Experience Timeline Grid */}
        <div className="mt-12 space-y-8">
          {(Array.isArray(experience.items) ? experience.items : []).map((item, idx) => {
            const accomplishments = Array.isArray(item.accomplishments) ? item.accomplishments : [];
            const technicalScope = Array.isArray(item.technicalScope) ? item.technicalScope : [];

            return (
              <div
                key={item.id}
                className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 sm:p-8 hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-all shadow-xs"
              >
                {/* Top Row: Role, Organization, Period */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#D8D8D5] dark:border-[#333333]">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs text-[#666666] dark:text-[#A8A8A8] mb-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span className="uppercase tracking-widest">
                        LOG // 0{idx + 1}
                      </span>
                      {item.subheading && (
                        <>
                          <span>·</span>
                          <span>{item.subheading}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-sans text-xl sm:text-2xl font-extrabold text-[#111111] dark:text-[#F5F5F2] tracking-tight">
                      {item.role}
                    </h3>
                    <div className="font-mono text-sm font-semibold text-[#666666] dark:text-[#A8A8A8] mt-1">
                      {item.organization}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333] px-3 py-1.5 self-start bg-[#E8E8E5] dark:bg-[#202020]">
                    <Calendar className="w-3.5 h-3.5 text-[#666666] dark:text-[#A8A8A8]" />
                    <span>{item.period}</span>
                  </div>
                </div>

                {/* Accomplishments Bullet Points */}
                <div className="py-6">
                  <div className="font-mono text-[11px] tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-3">
                    // VERIFIED IMPACT & DELIVERABLES
                  </div>
                  <ul className="space-y-2.5">
                    {accomplishments.map((point, pIdx) => (
                      <li
                        key={pIdx}
                        className="font-sans text-sm sm:text-base text-[#111111] dark:text-[#F5F5F2] flex items-start gap-2.5 leading-relaxed"
                      >
                        <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-1 flex-shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Scope Chips */}
                {technicalScope.length > 0 && (
                  <div className="pt-4 border-t border-[#D8D8D5] dark:border-[#333333] flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8] uppercase mr-1">
                      Scope:
                    </span>
                    {technicalScope.map((scope, sIdx) => (
                      <span
                        key={sIdx}
                        className="font-mono text-xs px-2.5 py-1 bg-[#E8E8E5] dark:bg-[#202020] text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333]"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
