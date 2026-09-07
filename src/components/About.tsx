import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { GraduationCap, MapPin, Compass } from 'lucide-react';
import { PortfolioData } from '../types';

interface AboutProps {
  about?: PortfolioData['about'];
}

export const About: React.FC<AboutProps> = ({ about: propAbout }) => {
  const about = propAbout || portfolioData.about;

  return (
    <section
      id="about"
      className="py-20 lg:py-28 border-b border-[#D8D8D5] dark:border-[#333333] relative bg-[#F5F5F2] dark:bg-[#111111] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {about.sectionLabel}
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#111111] dark:text-[#F5F5F2] mt-2">
              {about.headline}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 01 // OVERVIEW ]
          </span>
        </div>

        {/* Narrative & Engineering Perspective */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            {(Array.isArray(about.bio) ? about.bio : []).map((paragraph, idx) => (
              <p
                key={idx}
                className="font-sans text-base sm:text-lg text-[#111111] dark:text-[#F5F5F2] opacity-90 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}

            {/* Highlighted Perspective Box */}
            <div className="mt-8 border border-[#111111] dark:border-[#F5F5F2] bg-white dark:bg-[#181818] p-6 relative">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#111111] dark:bg-[#F5F5F2]" />
                  ENGINEERING PERSPECTIVE
                </span>
                <span className="font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8]">
                  PRIN-01
                </span>
              </div>
              <p className="font-sans text-sm sm:text-base font-medium text-[#111111] dark:text-[#F5F5F2] leading-snug">
                "{about.engineeringPerspective || portfolioData.about.engineeringPerspective}"
              </p>
            </div>
          </div>

          {/* Information Grid: Education, Location, Primary Focus */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Education Card */}
            <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] uppercase tracking-wider flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
                  EDUCATION
                </span>
                {about.education?.cgpa && (
                  <span className="font-mono text-xs font-bold text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333] px-2 py-0.5">
                    CGPA: {about.education.cgpa}
                  </span>
                )}
              </div>
              <h3 className="font-sans text-base font-bold text-[#111111] dark:text-[#F5F5F2]">
                {about.education?.degree || portfolioData.about.education.degree}
              </h3>
              <p className="font-sans text-sm text-[#666666] dark:text-[#A8A8A8] mt-1">
                {about.education?.institution || portfolioData.about.education.institution}
              </p>
              <div className="mt-3 pt-3 border-t border-[#D8D8D5] dark:border-[#333333] flex items-center justify-between font-mono text-xs text-[#666666] dark:text-[#A8A8A8]">
                <span>{about.education?.period || portfolioData.about.education.period}</span>
                <span>UNDERGRADUATE</span>
              </div>

              {/* Intermediate highlight */}
              {about.education?.intermediate && (
                <div className="mt-4 pt-3 border-t border-dashed border-[#D8D8D5] dark:border-[#333333]">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8]">
                    <span>{about.education.intermediate.degree || 'INTERMEDIATE (MPC)'}</span>
                    <span className="font-bold text-[#111111] dark:text-[#F5F5F2]">{about.education.intermediate.score}</span>
                  </div>
                  <div className="font-sans text-xs text-[#666666] dark:text-[#A8A8A8] mt-0.5">
                    {about.education.intermediate.institution} · {about.education.intermediate.period}
                  </div>
                </div>
              )}
            </div>

            {/* Location & Focus Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Location Card */}
              <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors">
                <span className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] uppercase tracking-wider flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
                  LOCATION
                </span>
                <p className="font-sans text-base font-bold text-[#111111] dark:text-[#F5F5F2]">
                  {about.location || portfolioData.about.location}
                </p>
                <span className="font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-2 block">
                  UTC+05:30 (IST)
                </span>
              </div>

              {/* Primary Focus Card */}
              <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors">
                <span className="font-mono text-xs text-[#666666] dark:text-[#A8A8A8] uppercase tracking-wider flex items-center gap-2 mb-3">
                  <Compass className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
                  CORE PILLARS
                </span>
                <ul className="space-y-1.5 font-mono text-xs text-[#111111] dark:text-[#F5F5F2]">
                  {(Array.isArray(about.primaryFocus) ? about.primaryFocus : portfolioData.about.primaryFocus).map((item, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <span className="text-[#666666] dark:text-[#A8A8A8]">›</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
