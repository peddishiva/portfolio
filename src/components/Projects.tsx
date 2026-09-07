'use client';

import React, { useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import {
  Github,
  ArrowUpRight,
  CheckCircle2,
  Terminal,
  Activity,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { PortfolioData } from '../types';

interface ProjectsProps {
  projects?: PortfolioData['projects'];
}

export const Projects: React.FC<ProjectsProps> = ({ projects: propProjects }) => {
  const projects = propProjects || portfolioData.projects;

  // Track active architecture tab per project
  const [activeTabs, setActiveTabs] = useState<Record<string, string>>({
    'proj-1': 'pipeline',
    'proj-2': 'pipeline',
    'proj-3': 'pipeline',
    'proj-4': 'pipeline',
  });

  const handleTabChange = (projectId: string, tabId: string) => {
    setActiveTabs((prev) => ({
      ...prev,
      [projectId]: tabId,
    }));
  };

  return (
    <section
      id="projects"
      className="py-20 lg:py-28 border-b border-[#D8D8D5] dark:border-[#333333] relative bg-[#F5F5F2] dark:bg-[#111111] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-8 border-b border-[#D8D8D5] dark:border-[#333333]">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
              {projects.sectionLabel}
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-[#111111] dark:text-[#F5F5F2] mt-2">
              {projects.headline}
            </h2>
            <p className="font-sans text-base text-[#666666] dark:text-[#A8A8A8] mt-2 max-w-2xl">
              {projects.supportingText}
            </p>
          </div>
          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] tracking-widest uppercase self-start sm:self-auto">
            [ 03 // FEATURED WORK ]
          </span>
        </div>

        {/* Projects List */}
        <div className="mt-12 space-y-12">
          {(projects.items || []).map((project) => {
            const tabs = Array.isArray(project.architectureTabs) && project.architectureTabs.length > 0
              ? project.architectureTabs
              : [
                  {
                    id: 'overview',
                    label: 'OVERVIEW',
                    description: project.description || 'Project architecture details will be added soon.',
                    steps: [],
                  },
                ];

            const currentTabId = activeTabs[project.id] || tabs[0]?.id || 'overview';
            const currentTab =
              tabs.find((t) => t.id === currentTabId) ||
              tabs[0] || {
                id: 'overview',
                label: 'OVERVIEW',
                description: project.description || 'Project architecture details will be added soon.',
                steps: [],
              };

            const articleId =
              project.id === 'proj-1'
                ? 'project-ai-call-auditor'
                : project.id === 'proj-2'
                ? 'project-ai-career-advisor'
                : project.id === 'proj-3'
                ? 'project-jarvis'
                : project.id === 'proj-4'
                ? 'project-financial-fraud-detection'
                : `project-${project.id}`;

            const verifiedFacts = Array.isArray(project.verifiedFacts) ? project.verifiedFacts : [];
            const technologies = Array.isArray(project.technologies) ? project.technologies : [];
            const visualFlow = Array.isArray(project.visualFlow) ? project.visualFlow : [];

            return (
              <article
                key={project.id}
                id={articleId}
                className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] transition-all shadow-xs hover:border-[#111111] dark:hover:border-[#F5F5F2]"
              >
                {/* Project Header Row */}
                <div className="p-6 sm:p-8 border-b border-[#D8D8D5] dark:border-[#333333] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base sm:text-lg font-bold text-[#111111] dark:text-[#F5F5F2]">
                      {project.number} //
                    </span>
                    <span className="font-mono text-xs tracking-widest uppercase px-2.5 py-1 bg-[#E8E8E5] dark:bg-[#222222] text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333]">
                      {project.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#D8D8D5] dark:border-[#333333] bg-transparent hover:bg-[#111111] hover:text-[#F5F5F2] dark:hover:bg-[#F5F5F2] dark:hover:text-[#111111] font-mono text-xs tracking-wider uppercase transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GITHUB REPO</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Main Details Grid */}
                <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Title, Description, Verified Facts & Tech */}
                  <div className="lg:col-span-6 space-y-6">
                    <div>
                      <h3 className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] dark:text-[#F5F5F2]">
                        {project.title}
                      </h3>
                      <p className="font-sans text-sm sm:text-base text-[#666666] dark:text-[#A8A8A8] mt-3 leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    {/* Verified Facts Checklist */}
                    <div className="border-t border-[#D8D8D5] dark:border-[#333333] pt-5">
                      <div className="font-mono text-[11px] tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>VERIFIED IMPLEMENTATION FACTS</span>
                      </div>
                      <ul className="space-y-2 font-mono text-xs text-[#111111] dark:text-[#F5F5F2]">
                        {verifiedFacts.map((fact, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <span className="text-[#666666] dark:text-[#A8A8A8] select-none mt-0.5">▪</span>
                            <span className="leading-snug">{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tech Stack Chips */}
                    <div className="border-t border-[#D8D8D5] dark:border-[#333333] pt-5">
                      <div className="font-mono text-[11px] tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-2">
                        // TECHNOLOGIES & LIBRARIES
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {technologies.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 bg-[#E8E8E5] dark:bg-[#222222] text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333] font-mono text-xs"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Visual Flow & Interactive Architecture Panel */}
                  <div className="lg:col-span-6 flex flex-col justify-between border border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#141414] p-5 sm:p-6">
                    <div>
                      {/* Visual Flow Pipeline */}
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-[10px] tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase flex items-center gap-1.5">
                            <Activity className="w-3 h-3 text-[#111111] dark:text-[#F5F5F2]" />
                            END-TO-END PIPELINE FLOW
                          </span>
                          <span className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8]">
                            {visualFlow.length} STAGES
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 p-3 bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333]">
                          {visualFlow.map((step, sIdx) => (
                            <React.Fragment key={sIdx}>
                              <span className="font-mono text-[11px] font-medium text-[#111111] dark:text-[#F5F5F2] px-1.5 py-0.5 bg-[#E8E8E5] dark:bg-[#222222]">
                                {step}
                              </span>
                              {sIdx < visualFlow.length - 1 && (
                                <ArrowRight className="w-3 h-3 text-[#666666] dark:text-[#A8A8A8] flex-shrink-0" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      {/* Architecture Tabs Navigation */}
                      <div className="border-b border-[#D8D8D5] dark:border-[#333333] flex flex-wrap gap-1">
                        {tabs.map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => handleTabChange(project.id, tab.id)}
                            className={`px-3 py-1.5 font-mono text-xs tracking-wider uppercase transition-colors border-b-2 cursor-pointer ${
                              currentTabId === tab.id
                                ? 'border-[#111111] dark:border-[#F5F5F2] text-[#111111] dark:text-[#F5F5F2] font-bold bg-white dark:bg-[#181818]'
                                : 'border-transparent text-[#666666] dark:text-[#A8A8A8] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {/* Active Tab Content */}
                      <div className="mt-4">
                        <div className="font-mono text-[11px] text-[#666666] dark:text-[#A8A8A8] mb-3">
                          {currentTab.description}
                        </div>

                        {/* If Steps exist */}
                        {currentTab.steps && (
                          <div className="space-y-2.5">
                            {currentTab.steps.map((st, sIdx) => (
                              <div
                                key={sIdx}
                                className="p-2.5 border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] flex flex-col sm:flex-row sm:items-start justify-between gap-1.5"
                              >
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] font-bold text-[#666666] dark:text-[#A8A8A8]">
                                      {st.step} //
                                    </span>
                                    <span className="font-sans text-xs font-bold text-[#111111] dark:text-[#F5F5F2]">
                                      {st.title}
                                    </span>
                                  </div>
                                  <p className="font-sans text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-1">
                                    {st.detail}
                                  </p>
                                </div>
                                {st.tag && (
                                  <span className="self-start font-mono text-[9px] px-1.5 py-0.5 bg-[#E8E8E5] dark:bg-[#222222] text-[#111111] dark:text-[#F5F5F2] border border-[#D8D8D5] dark:border-[#333333] uppercase">
                                    {st.tag}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* If Spec Details exist */}
                        {currentTab.specDetails && (
                          <div className="mt-3 pt-3 border-t border-dashed border-[#D8D8D5] dark:border-[#333333] grid grid-cols-2 gap-2">
                            {currentTab.specDetails.map((spec, spIdx) => (
                              <div
                                key={spIdx}
                                className="p-2 bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333]"
                              >
                                <div className="font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8] uppercase">
                                  {spec.key}
                                </div>
                                <div className="font-mono text-xs font-semibold text-[#111111] dark:text-[#F5F5F2] mt-0.5">
                                  {spec.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* If Output Preview exists */}
                        {currentTab.outputPreview && (
                          <div className="mt-2 p-3 bg-[#111111] text-[#F5F5F2] dark:bg-[#0A0A0A] dark:text-[#F5F5F2] font-mono text-xs border border-[#333333]">
                            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#2C2C2A] text-[10px] text-[#A8A8A8] uppercase">
                              <span className="flex items-center gap-1">
                                <Terminal className="w-3 h-3" />
                                TELEMETRY & AUDIT OUTPUT
                              </span>
                              <span>LIVE PAYLOAD PREVIEW</span>
                            </div>
                            <div className="space-y-1 text-[11px]">
                              {Array.isArray(currentTab.outputPreview.content) ? (
                                currentTab.outputPreview.content.map((line, lIdx) => (
                                  <div key={lIdx} className="flex items-start gap-1.5">
                                    <span className="text-emerald-400 select-none">›</span>
                                    <span>{line}</span>
                                  </div>
                                ))
                              ) : (
                                <pre className="whitespace-pre-wrap">
                                  {JSON.stringify(currentTab.outputPreview.content, null, 2)}
                                </pre>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-3 border-t border-[#D8D8D5] dark:border-[#333333] flex items-center justify-between font-mono text-[10px] text-[#666666] dark:text-[#A8A8A8]">
                      <span>STATUS: REPOSITORY PUBLIC</span>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#111111] dark:hover:text-[#F5F5F2] font-semibold transition-colors cursor-pointer"
                        title={`Open ${project.title} on GitHub`}
                      >
                        VIEW SYSTEM CODE <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
