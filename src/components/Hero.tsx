'use client';

import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { ArrowDown, ArrowUpRight, Mail, Github, Linkedin } from 'lucide-react';
import { PortfolioData } from '../types';

interface HeroProps {
  personal?: PortfolioData['personal'];
}

export const Hero: React.FC<HeroProps> = ({ personal: propPersonal }) => {
  const personal = propPersonal || portfolioData.personal;

  const handleScrollToWork = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById('projects');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToProject = (id: string) => {
    const target = document.getElementById(id) || document.getElementById('projects');
    if (target) {
      const navOffset = 70;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = Math.max(0, elementPosition + window.pageYOffset - navOffset);
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-[calc(100vh-4.5rem)] pt-24 sm:pt-28 pb-14 flex flex-col justify-between border-b border-[#D8D8D5] dark:border-[#333333] overflow-x-clip bg-[#F5F5F2] dark:bg-[#111111]"
    >
      {/* Background Subtle Grid Accent */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05] bg-[radial-gradient(#000000_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10 flex-1 flex flex-col justify-between">
        {/* Top Meta Headers */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
            [ COMPUTER SCIENCE // B.TECH ]
          </div>

          <div className="sm:text-right space-y-1">
            <div className="flex items-center sm:justify-end space-x-2 text-[10px] font-mono text-[#111111] dark:text-[#F5F5F2]">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="font-semibold">Available for Roles</span>
            </div>
            <p className="text-[10px] font-mono text-[#666666] dark:text-[#A8A8A8] tracking-wider">
              SDE / AI-ML / SOFTWARE ENG.
            </p>
          </div>
        </div>

        {/* Massive Bold Editorial Typography Display */}
        <div className="my-auto py-6 sm:py-10">
          <div className="relative select-none mb-2">
            <h1 className="text-6xl sm:text-8xl md:text-[115px] lg:text-[135px] xl:text-[150px] font-black leading-[0.86] tracking-tighter text-[#111111] dark:text-[#F5F5F2] m-0">
              SHIVA
            </h1>
            <h1
              id="hero-surname-peddi"
              className="w-fit text-6xl sm:text-8xl md:text-[115px] lg:text-[135px] xl:text-[150px] font-black leading-[0.86] tracking-tighter text-stroke-editorial-thick peddi-hero-text m-0"
            >
              PEDDI
            </h1>
            {/* Technical Angled Line Accent */}
            <div className="hidden sm:block absolute right-12 bottom-8 w-44 h-[1.5px] bg-[#111111] dark:bg-[#F5F5F2] opacity-25 rotate-45 pointer-events-none" />
          </div>

          {/* Grid Layout: Intro Text + Quick Project Preview Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10 sm:mt-12 items-end">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xl sm:text-2xl font-semibold leading-tight text-[#111111] dark:text-[#F5F5F2] max-w-xl">
                {personal.tagline}
              </p>
              <p className="text-sm text-[#666666] dark:text-[#A8A8A8] leading-relaxed max-w-lg">
                {personal.narrative}
              </p>

              {/* Working Action Buttons Row */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <a
                  id="hero-view-work-btn"
                  href="#projects"
                  onClick={handleScrollToWork}
                  className="inline-flex items-center gap-2 bg-[#111111] dark:bg-[#F5F5F2] text-[#F5F5F2] dark:text-[#111111] hover:bg-black dark:hover:bg-white px-5 py-2.5 font-mono text-[11px] font-bold tracking-widest uppercase transition-colors"
                >
                  <span>VIEW MY WORK</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>

                <a
                  id="hero-linkedin-btn"
                  href={personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] hover:border-[#111111] dark:hover:border-[#F5F5F2] px-3.5 py-2.5 font-mono text-[11px] tracking-wider text-[#111111] dark:text-[#F5F5F2] hover:bg-[#E8E8E5] dark:hover:bg-[#1D1D1D] transition-colors uppercase cursor-pointer"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LINKEDIN</span>
                  <ArrowUpRight className="w-3 h-3 text-[#666666] dark:text-[#A8A8A8]" />
                </a>

                <a
                  id="hero-github-btn"
                  href={personal.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] hover:border-[#111111] dark:hover:border-[#F5F5F2] px-3.5 py-2.5 font-mono text-[11px] tracking-wider text-[#111111] dark:text-[#F5F5F2] hover:bg-[#E8E8E5] dark:hover:bg-[#1D1D1D] transition-colors uppercase cursor-pointer"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GITHUB</span>
                  <ArrowUpRight className="w-3 h-3 text-[#666666] dark:text-[#A8A8A8]" />
                </a>

                <a
                  id="hero-email-btn"
                  href={`mailto:${personal.email}?subject=Inquiry%20from%20Portfolio`}
                  className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] hover:border-[#111111] dark:hover:border-[#F5F5F2] px-3.5 py-2.5 font-mono text-[11px] tracking-wider text-[#111111] dark:text-[#F5F5F2] hover:bg-[#E8E8E5] dark:hover:bg-[#1D1D1D] transition-colors uppercase cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>EMAIL DIRECT</span>
                  <ArrowUpRight className="w-3 h-3 text-[#666666] dark:text-[#A8A8A8]" />
                </a>
              </div>
            </div>

            {/* Quick Project Preview Cards */}
            <div className="lg:col-span-6 flex flex-wrap sm:flex-nowrap justify-start lg:justify-end items-end gap-4 pb-2">
              {/* Proj_01 Preview */}
              <div className="border border-[#111111] dark:border-[#F5F5F2] p-5 w-full sm:w-52 h-48 flex flex-col justify-between bg-white dark:bg-[#181818] transition-transform hover:-translate-y-1 shadow-xs">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
                    Proj_01
                  </span>
                  <div className="w-2.5 h-2.5 border border-[#111111] dark:border-[#F5F5F2]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase mb-1 text-[#111111] dark:text-[#F5F5F2]">
                    AI Call Auditor
                  </h3>
                  <p className="text-[10px] text-[#666666] dark:text-[#A8A8A8] leading-tight">
                    Speech processing & RAG-based compliance automation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleScrollToProject('project-ai-call-auditor')}
                  className="text-[10px] font-mono uppercase underline text-left text-[#111111] dark:text-[#F5F5F2] hover:opacity-75 transition-opacity cursor-pointer flex items-center justify-between"
                >
                  <span>View Project</span>
                  <span>↗</span>
                </button>
              </div>

              {/* Proj_02 Preview */}
              <div className="border border-[#111111] dark:border-[#F5F5F2] p-5 w-full sm:w-52 h-48 flex flex-col justify-between bg-white dark:bg-[#181818] transition-transform hover:-translate-y-1 shadow-xs">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
                    Proj_02
                  </span>
                  <div className="w-2.5 h-2.5 border border-[#111111] dark:border-[#F5F5F2]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase mb-1 text-[#111111] dark:text-[#F5F5F2]">
                    Jarvis Voice
                  </h3>
                  <p className="text-[10px] text-[#666666] dark:text-[#A8A8A8] leading-tight">
                    Voice-activated desktop automation & LLM control.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleScrollToProject('project-jarvis')}
                  className="text-[10px] font-mono uppercase underline text-left text-[#111111] dark:text-[#F5F5F2] hover:opacity-75 transition-opacity cursor-pointer flex items-center justify-between"
                >
                  <span>View Project</span>
                  <span>↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Editorial Scroll Indicator */}
        <div className="pt-6 border-t border-[#D8D8D5] dark:border-[#333333] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-[1px] h-8 bg-[#D8D8D5] dark:bg-[#333333] relative">
              <div className="absolute bottom-0 w-2 h-2 border-b border-r border-[#666666] dark:border-[#A8A8A8] transform rotate-45 -translate-x-[3.5px]" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
              Explore Portfolio
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-8 font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] uppercase tracking-widest">
            <span className="text-[#111111] dark:text-[#F5F5F2] font-semibold">
              STATUS: OPEN TO WORK
            </span>
            <span className="text-[#D8D8D5] dark:text-[#333333]">•</span>
            <span>B.TECH CSE (AI-ML) · CMRIT</span>
            <span className="text-[#D8D8D5] dark:text-[#333333]">•</span>
            <span className="text-[#111111] dark:text-[#F5F5F2] font-bold">
              CGPA: {personal.cgpa}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
