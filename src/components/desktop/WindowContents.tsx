'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Send,
  Users,
} from 'lucide-react';
import type { PortfolioData, ProjectItem } from '@/types';
import type { DesktopWindowKind } from '@/lib/desktopLayout';
import { safeAssetUrl } from '@/lib/siteSettings';

interface WindowContentsProps {
  kind: DesktopWindowKind;
  refId?: string;
  videoUrl?: string;
  title?: string;
  data: PortfolioData;
  isCompact?: boolean;
  onOpenProject: (project: ProjectItem) => void;
}

const WindowVideoCard: React.FC<{ url: string; title?: string }> = ({ url, title }) => (
  <div
    data-window-video-container="true"
    className="w-full aspect-video rounded-[8px] overflow-hidden border border-black/12 bg-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.08)]"
  >
    <video
      src={url}
      controls
      playsInline
      preload="metadata"
      aria-label={title ? `${title} video` : 'Window video'}
      className="w-full h-full object-contain bg-[#111111] block"
    />
  </div>
);

export const WindowContents: React.FC<WindowContentsProps> = ({
  kind,
  refId,
  videoUrl,
  title,
  data,
  isCompact = false,
  onOpenProject,
}) => {
  const safeVideoUrl = safeAssetUrl(videoUrl, '');

  const body = (() => {
    switch (kind) {
      case 'project': {
        const project =
          data.projects.items.find((p) => p.id === refId) ?? data.projects.items[0];
        return project ? (
          <ProjectDetailView
            project={project}
            videoUrl={safeVideoUrl || undefined}
            isCompact={isCompact}
          />
        ) : null;
      }
      case 'projects-index':
        return <ProjectsIndexView data={data} onOpenProject={onOpenProject} />;
      case 'about':
        return <AboutView data={data} />;
      case 'toolkit':
        return <ToolkitView data={data} initialCategoryId={refId} />;
      case 'experience':
        return <ExperienceView data={data} />;
      case 'community':
        return <CommunityView data={data} />;
      case 'credentials':
        return <CredentialsView data={data} highlightId={refId} />;
      case 'education':
        return <EducationView data={data} />;
      case 'languages':
        return <LanguagesView data={data} />;
      case 'contact':
        return <ContactView data={data} />;
    }
  })();

  if (!safeVideoUrl || kind === 'project') {
    return body;
  }

  return (
    <div className="space-y-4">
      <WindowVideoCard url={safeVideoUrl} title={title} />
      {body}
    </div>
  );
};

const ProjectDetailView: React.FC<{
  project: ProjectItem;
  videoUrl?: string;
  isCompact?: boolean;
}> = ({
  project,
  videoUrl,
  isCompact = false,
}) => {
  const [activeTabId, setActiveTabId] = useState(
    project.architectureTabs[0]?.id ?? ''
  );

  const activeTab = useMemo(
    () =>
      project.architectureTabs.find((t) => t.id === activeTabId) ??
      project.architectureTabs[0],
    [project.architectureTabs, activeTabId]
  );

  const normalizedSummary = project.description.trim().toLowerCase();
  const showTabDescription = Boolean(
    activeTab?.description &&
      activeTab.description.trim().toLowerCase() !== normalizedSummary
  );
  const hasActiveTabBody = Boolean(
    showTabDescription ||
      (activeTab?.steps && activeTab.steps.length > 0) ||
      (activeTab?.specDetails && activeTab.specDetails.length > 0) ||
      activeTab?.outputPreview
  );
  const showTabsBlock =
    project.architectureTabs.length > 1 || (project.architectureTabs.length === 1 && hasActiveTabBody);

  return (
    <div className="space-y-4 text-[#1D1D1F] min-w-0">
      {/* Compact Finder header: title gets full row width on narrow windows; Live/Source wrap underneath */}
      <div className="flex flex-col @[460px]:flex-row @[460px]:items-start gap-3 pb-3.5 border-b border-black/10">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-[6px] overflow-hidden border border-black/12 bg-[#DEDAD9] shrink-0 flex items-center justify-center">
            {project.imageUrl ? (
              <img
                src={project.imageUrl}
                alt=""
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <span className="font-mono text-[11px] font-semibold tracking-tight text-[#3A3A3C]">
                {project.number}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E6E73] break-words">
              {project.number} · {project.category}
            </div>
            <h3 className="text-[16px] @[460px]:text-[17px] font-semibold tracking-tight leading-snug text-[#1D1D1F] break-words">
              {project.title}
            </h3>
          </div>
        </div>

        {(project.liveUrl || project.githubUrl) && (
          <div className="flex flex-wrap items-center gap-2 @[460px]:justify-end @[460px]:gap-1.5 shrink-0">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-[6px] border border-black/14 bg-white/80 text-[#1D1D1F] font-sans font-medium hover:bg-white transition-colors whitespace-nowrap ${
                  isCompact ? 'min-h-[38px] px-3.5 py-2 text-[12px]' : 'px-2.5 py-1 text-[11px]'
                }`}
              >
                <Globe className={isCompact ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
                Live
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-[6px] bg-[#1D1D1F] text-white font-sans font-medium hover:opacity-90 transition-opacity whitespace-nowrap ${
                  isCompact ? 'min-h-[38px] px-3.5 py-2 text-[12px]' : 'px-2.5 py-1 text-[11px]'
                }`}
              >
                <Github className={isCompact ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
                Source
                <ArrowUpRight className="w-3 h-3 opacity-75" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Uploaded window video (holds paused until user clicks Play) */}
      {videoUrl && <WindowVideoCard url={videoUrl} title={project.title} />}

      {/* Single concise summary (never repeated below) */}
      <p className="text-[13px] text-[#3A3A3C] leading-[1.55] break-words">
        {project.description}
      </p>

      {/* Details section */}
      <section aria-label="Details" className="space-y-2.5 pt-3 border-t border-black/10">
        <div className="flex items-center justify-between">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73]">
            Details
          </h4>
        </div>

        <dl className="grid grid-cols-1 @[420px]:grid-cols-[96px_1fr] gap-y-2 gap-x-3 text-[12px]">
          <dt className="text-[#6E6E73] text-left @[420px]:text-right font-medium @[420px]:font-normal">
            Category
          </dt>
          <dd className="text-[#1D1D1F] font-medium min-w-0 break-words -mt-1 @[420px]:mt-0 mb-1 @[420px]:mb-0">
            {project.category}
          </dd>

          {project.technologies.length > 0 && (
            <>
              <dt className="text-[#6E6E73] text-left @[420px]:text-right font-medium @[420px]:font-normal @[420px]:pt-0.5">
                Stack
              </dt>
              <dd className="flex flex-wrap gap-1 min-w-0 -mt-1 @[420px]:mt-0 mb-1 @[420px]:mb-0">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-1.5 py-0.5 rounded-[4px] border border-black/10 bg-white/70 font-mono text-[10px] text-[#1D1D1F] break-words max-w-full"
                  >
                    {tech}
                  </span>
                ))}
              </dd>
            </>
          )}

          {project.visualFlow.length > 0 && (
            <>
              <dt className="text-[#6E6E73] text-left @[420px]:text-right font-medium @[420px]:font-normal @[420px]:pt-0.5">
                Pipeline
              </dt>
              <dd className="flex flex-wrap items-center gap-1 min-w-0 -mt-1 @[420px]:mt-0 mb-1 @[420px]:mb-0">
                {project.visualFlow.map((node, i) => (
                  <React.Fragment key={node}>
                    <span className="px-1.5 py-0.5 rounded-[4px] bg-black/[0.06] text-[11px] text-[#1D1D1F] break-words max-w-full">
                      {node}
                    </span>
                    {i < project.visualFlow.length - 1 && (
                      <ArrowRight className="w-2.5 h-2.5 text-[#8E8E93] shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </dd>
            </>
          )}

          {project.verifiedFacts.length > 0 && (
            <>
              <dt className="text-[#6E6E73] text-left @[420px]:text-right font-medium @[420px]:font-normal">
                Highlights
              </dt>
              <dd className="min-w-0 -mt-1 @[420px]:mt-0">
                <ul className="space-y-1 text-[12px] text-[#3A3A3C]">
                  {project.verifiedFacts.map((fact) => (
                    <li key={fact} className="flex gap-1.5 leading-snug break-words">
                      <span className="text-[#8E8E93] shrink-0">•</span>
                      <span className="min-w-0">{fact}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </>
          )}
        </dl>
      </section>

      {/* Preview section (reserved media aspect ratio + interactive architecture views) */}
      {(project.imageUrl || showTabsBlock) && (
        <section aria-label="Preview" className="space-y-3 pt-3 border-t border-black/10">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73]">
            Preview
          </h4>

          {project.imageUrl && (
            <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-black/12 bg-[#DEDAD9]">
              <img
                src={project.imageUrl}
                alt={`${project.title} preview`}
                className="w-full h-full object-cover object-center"
              />
            </div>
          )}

          {showTabsBlock && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5 border-b border-black/10 pb-2">
                {project.architectureTabs.map((tab) => {
                  const selected = activeTab?.id === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTabId(tab.id)}
                      className={`rounded-[5px] font-mono text-[10px] tracking-[0.06em] uppercase transition-colors ${
                        isCompact ? 'min-h-[36px] px-3 py-1.5' : 'px-2.5 py-1'
                      } ${
                        selected
                          ? 'bg-[#1D1D1F] text-white'
                          : 'text-[#3A3A3C] bg-black/[0.04] hover:bg-black/[0.08]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeTab && (
                <div className="space-y-2.5">
                  {showTabDescription && (
                    <p className="text-[12px] text-[#3A3A3C] leading-relaxed">
                      {activeTab.description}
                    </p>
                  )}

                  {activeTab.steps && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {activeTab.steps.map((s) => (
                        <div
                          key={s.step}
                          className="p-3 rounded-[7px] bg-white/60 border border-black/8 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] text-[#6E6E73]">
                            <span>{s.step}</span>
                            {s.tag && (
                              <span className="text-[#1D1D1F] font-medium">
                                {s.tag}
                              </span>
                            )}
                          </div>
                          <div className="text-[12.5px] font-semibold text-[#1D1D1F]">{s.title}</div>
                          <p className="text-[11.5px] leading-relaxed text-[#3A3A3C]">
                            {s.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab.specDetails && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {activeTab.specDetails.map((spec) => (
                        <div
                          key={spec.key}
                          className="px-3 py-2 rounded-[6px] border border-black/8 bg-white/55 flex flex-col gap-0.5"
                        >
                          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#6E6E73]">
                            {spec.key}
                          </span>
                          <span className="text-[11.5px] font-medium text-[#1D1D1F]">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab.outputPreview && Array.isArray(activeTab.outputPreview.content) && (
                    <div className="p-3 rounded-[7px] bg-[#1C1C1E] text-zinc-100 font-mono text-[11px] space-y-1.5 border border-black/15">
                      {activeTab.outputPreview.content.map((line, i) => (
                        <div key={i} className="leading-relaxed">
                          <span className="text-zinc-500 mr-1.5">&gt;</span>
                          {line}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

const ProjectsIndexView: React.FC<{
  data: PortfolioData;
  onOpenProject: (project: ProjectItem) => void;
}> = ({ data, onOpenProject }) => (
  <div className="space-y-5">
    <div className="border-b border-black/10 pb-4 flex flex-wrap items-end justify-between gap-2">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
          {data.projects.sectionLabel}
        </div>
        <h3 className="text-2xl font-extrabold tracking-tight mt-1">
          All Engineering Projects
        </h3>
        <p className="text-sm text-zinc-600 mt-1">
          {data.projects.supportingText}
        </p>
      </div>
      <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-600 px-2.5 py-1 rounded-md border border-black/10 bg-black/[0.03]">
        {data.projects.items.length} Projects
      </div>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      {data.projects.items.map((proj) => (
        <button
          key={proj.id}
          type="button"
          onClick={() => onOpenProject(proj)}
          className="group text-left p-5 rounded-xl border border-black/10 bg-black/[0.02] hover:bg-black/[0.05] transition-colors space-y-3"
        >
          {proj.imageUrl && (
            <div className="-mx-1 -mt-1 overflow-hidden rounded-lg border border-black/8 bg-white">
              <img
                src={proj.imageUrl}
                alt={`${proj.title} screenshot`}
                className="w-full h-28 object-cover object-center"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-zinc-500">
            <span className="truncate">
              {proj.number} · {proj.category}
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {proj.liveUrl && (
                <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-600/10 text-emerald-700 border border-emerald-600/20">
                  Live
                </span>
              )}
              <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-[#111111] transition-colors" />
            </span>
          </div>
          <div className="text-lg font-extrabold tracking-tight">{proj.title}</div>
          <p className="text-xs leading-relaxed text-zinc-600 line-clamp-3">
            {proj.description}
          </p>
          <div className="flex flex-wrap gap-1 pt-1">
            {proj.technologies.slice(0, 4).map((t) => (
              <span
                key={t}
                className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/6"
              >
                {t}
              </span>
            ))}
          </div>
        </button>
      ))}
    </div>
  </div>
);

const AboutView: React.FC<{ data: PortfolioData }> = ({ data }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-4 border-b border-black/10 dark:border-white/10 pb-5">
      <img
        src="/assets/aistudio/left_view_a3c56bf9.png"
        alt={data.personal.fullName}
        className="w-16 h-16 rounded-full object-cover object-center border border-black/10 dark:border-white/15 bg-white shrink-0"
      />
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          {data.personal.metaLocation}
        </div>
        <h3 className="text-2xl font-extrabold tracking-tight">
          {data.personal.name} {data.personal.surname}
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">{data.personal.degree}</p>
      </div>
    </div>

    <div className="space-y-3">
      <h4 className="text-lg font-bold tracking-tight">{data.about.headline}</h4>
      {data.about.bio.map((para, i) => (
        <p key={i} className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          {para}
        </p>
      ))}
    </div>

    <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/8 dark:border-white/10 space-y-1.5">
      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
        Engineering Perspective
      </div>
      <p className="text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
        {data.about.engineeringPerspective}
      </p>
    </div>

    <div className="grid sm:grid-cols-2 gap-4 pt-1">
      <div className="space-y-1">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5" />
          Location
        </div>
        <div className="text-sm font-medium">{data.about.location}</div>
      </div>

      <div className="space-y-1">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          Availability
        </div>
        <div className="text-sm font-medium">{data.personal.availability}</div>
      </div>
    </div>

    <div className="space-y-2 border-t border-black/10 dark:border-white/10 pt-4">
      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
        Primary Focus
      </div>
      <div className="flex flex-wrap gap-2">
        {data.about.primaryFocus.map((f) => (
          <span
            key={f}
            className="px-3 py-1 rounded-md bg-black/[0.04] dark:bg-white/[0.07] border border-black/8 dark:border-white/10 text-xs font-medium"
          >
            {f}
          </span>
        ))}
      </div>
    </div>

    {data.settings?.resumeUrl && (
      <div className="pt-2">
        <a
          href={data.settings.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111111] text-white font-mono text-[11px] uppercase tracking-wider hover:opacity-90 transition-opacity"
        >
          <FileText className="w-3.5 h-3.5" />
          Download Resume (PDF)
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    )}
  </div>
);

const ToolkitView: React.FC<{ data: PortfolioData; initialCategoryId?: string }> = ({
  data,
  initialCategoryId,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialCategoryId || 'all');

  const categories = useMemo(() => {
    if (selectedId === 'all') return data.toolkit.categories;
    return data.toolkit.categories.filter((c) => c.id === selectedId);
  }, [data.toolkit.categories, selectedId]);

  return (
    <div className="space-y-5">
      <div className="border-b border-black/10 dark:border-white/10 pb-4 space-y-1">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          {data.toolkit.sectionLabel}
        </div>
        <h3 className="text-2xl font-extrabold tracking-tight">{data.toolkit.headline}</h3>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedId('all')}
          className={`px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-wider transition-colors ${
            selectedId === 'all'
              ? 'bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111]'
              : 'bg-black/5 dark:bg-white/8 text-zinc-600 dark:text-zinc-300'
          }`}
        >
          All ({data.toolkit.categories.length})
        </button>
        {data.toolkit.categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedId(cat.id)}
            className={`px-3 py-1.5 rounded-md font-mono text-[10px] uppercase tracking-wider transition-colors ${
              selectedId === cat.id
                ? 'bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111]'
                : 'bg-black/5 dark:bg-white/8 text-zinc-600 dark:text-zinc-300'
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="p-4 rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.02] dark:bg-white/[0.04] space-y-3"
          >
            <div>
              <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                {cat.number}
              </div>
              <div className="text-sm font-extrabold tracking-tight">{cat.title}</div>
              {cat.description && (
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  {cat.description}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cat.skills.map((skill) => (
                <span
                  key={skill.name}
                  className={`px-2.5 py-1 rounded-md text-xs border ${
                    skill.highlight
                      ? 'border-[#111111]/25 dark:border-white/25 bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111] font-medium'
                      : 'border-black/10 dark:border-white/12 bg-white/70 dark:bg-white/5 text-zinc-700 dark:text-zinc-200'
                  }`}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ExperienceView: React.FC<{ data: PortfolioData }> = ({ data }) => (
  <div className="space-y-6">
    <div className="border-b border-black/10 dark:border-white/10 pb-4">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
        {data.experience.sectionLabel}
      </div>
      <h3 className="text-2xl font-extrabold tracking-tight mt-1">
        Experience & Internships
      </h3>
    </div>

    <div className="space-y-4">
      {data.experience.items.map((exp) => (
        <article
          key={exp.id}
          className="p-5 rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.02] dark:bg-white/[0.04] space-y-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h4 className="text-base font-extrabold tracking-tight">{exp.role}</h4>
              <div className="text-sm text-zinc-600 dark:text-zinc-300">
                {exp.organization}
                {exp.subheading ? ` · ${exp.subheading}` : ''}
              </div>
            </div>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              {exp.period}
            </span>
          </div>

          <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
            {exp.accomplishments.map((acc) => (
              <li key={acc} className="flex gap-2">
                <span className="text-zinc-400 shrink-0">—</span>
                <span>{acc}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {exp.technicalScope.map((scope) => (
              <span
                key={scope}
                className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/6 dark:bg-white/10"
              >
                {scope}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  </div>
);

const CommunityView: React.FC<{ data: PortfolioData }> = ({ data }) => (
  <div className="space-y-6">
    <div className="border-b border-black/10 dark:border-white/10 pb-4">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
        <Users className="w-3.5 h-3.5" />
        {data.community.sectionLabel}
      </div>
      <h3 className="text-2xl font-extrabold tracking-tight mt-1">
        {data.community.leadTitle}
      </h3>
      <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
        {data.community.leadRole} · {data.community.organization} ({data.community.period})
      </p>
    </div>

    <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
      {data.community.accomplishments.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span className="text-zinc-400 shrink-0">—</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>

    <div className="p-5 rounded-xl bg-[#18181B] text-white space-y-2 border border-white/10">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-amber-300">
        <span>{data.community.hackathonHighlight.event}</span>
        <span>{data.community.hackathonHighlight.date}</span>
      </div>
      <h4 className="text-lg font-extrabold tracking-tight">
        {data.community.hackathonHighlight.title} — {data.community.hackathonHighlight.project}
      </h4>
      <p className="text-sm text-zinc-300 leading-relaxed">
        {data.community.hackathonHighlight.description}
      </p>
      <div className="font-mono text-[11px] text-zinc-400 pt-1">
        {data.community.hackathonHighlight.role}
      </div>
    </div>

    <div className="flex flex-wrap gap-1.5">
      {data.community.scopeChips.map((chip) => (
        <span
          key={chip}
          className="px-2.5 py-1 rounded-md border border-black/10 dark:border-white/12 bg-black/[0.03] dark:bg-white/[0.05] text-xs"
        >
          {chip}
        </span>
      ))}
    </div>
  </div>
);

const CredentialsView: React.FC<{ data: PortfolioData; highlightId?: string }> = ({
  data,
  highlightId,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    highlightId && highlightId !== 'legend' ? highlightId : null
  );

  return (
    <div className="space-y-6">
      {/* Legend Tier Highlight */}
      <div className="p-5 rounded-xl bg-gradient-to-br from-[#FDE68A]/70 via-[#F59E0B]/30 to-transparent dark:from-amber-500/20 dark:via-amber-700/10 border border-amber-500/35 space-y-2">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-amber-900 dark:text-amber-200">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Award className="w-3.5 h-3.5" />
            {data.signals.legendTier.tier}
          </span>
          <span>{data.signals.legendTier.cohort}</span>
        </div>
        <h3 className="text-xl font-extrabold tracking-tight">
          {data.signals.legendTier.title}
        </h3>
        <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
          {data.signals.legendTier.description}
        </p>
      </div>

      {/* Expandable Credentials List */}
      <div className="space-y-2">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          Verified Archive ({data.signals.credentials.length})
        </div>

        {data.signals.credentials.map((cred) => {
          const isOpen = expandedId === cred.id;
          return (
            <div
              key={cred.id}
              className="rounded-lg border border-black/10 dark:border-white/12 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : cred.id)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{cred.title}</div>
                  <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                    {cred.issuer} {cred.year ? `· ${cred.year}` : ''}
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0 text-zinc-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0 text-zinc-400" />
                )}
              </button>
              {isOpen && (
                <div className="px-4 pb-3.5 pt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 bg-black/[0.02] dark:bg-white/[0.03] border-t border-black/6 dark:border-white/8 space-y-1">
                  <p>{cred.description}</p>
                  <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {cred.category} {cred.badge ? `· ${cred.badge}` : ''}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const EducationView: React.FC<{ data: PortfolioData }> = ({ data }) => {
  const { education } = data.about;
  return (
    <div className="space-y-5">
      <div className="border-b border-black/10 dark:border-white/10 pb-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5" />
          Academic Record
        </div>
        <h3 className="text-2xl font-extrabold tracking-tight mt-1">Education</h3>
      </div>

      <div className="p-5 rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.02] dark:bg-white/[0.04] space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="text-base font-extrabold">{education.degree}</h4>
          <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {education.period}
          </span>
        </div>
        <div className="text-sm text-zinc-600 dark:text-zinc-300">
          {education.institution}
        </div>
        <div className="font-mono text-xs pt-1">CGPA: {education.cgpa}</div>
      </div>

      {education.intermediate && (
        <div className="p-5 rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.02] dark:bg-white/[0.04] space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-base font-bold">{education.intermediate.degree}</h4>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              {education.intermediate.period}
            </span>
          </div>
          <div className="text-sm text-zinc-600 dark:text-zinc-300">
            {education.intermediate.institution}
          </div>
          <div className="font-mono text-xs pt-1">{education.intermediate.score}</div>
        </div>
      )}
    </div>
  );
};

const LanguagesView: React.FC<{ data: PortfolioData }> = ({ data }) => (
  <div className="space-y-5">
    <div className="border-b border-black/10 dark:border-white/10 pb-4">
      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
        <Globe className="w-3.5 h-3.5" />
        Communication
      </div>
      <h3 className="text-2xl font-extrabold tracking-tight mt-1">Languages</h3>
    </div>

    <div className="grid sm:grid-cols-2 gap-3">
      {data.signals.languages.map((lang) => (
        <div
          key={lang.name}
          className="p-4 rounded-xl border border-black/10 dark:border-white/12 bg-black/[0.02] dark:bg-white/[0.04] space-y-1"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-bold">{lang.name}</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {lang.proficiency}
            </span>
          </div>
          <div className="text-xs text-zinc-600 dark:text-zinc-300">{lang.level}</div>
        </div>
      ))}
    </div>
  </div>
);

const ContactView: React.FC<{ data: PortfolioData }> = ({ data }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [sent, setSent] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore clipboard errors in restricted browsers
    }
  };

  const buildDraft = () =>
    `Hi Shiva,\n\n${message.trim()}\n\nBest,\n${name.trim() || 'Recruiter / Collaborator'}${
      email.trim() ? `\n${email.trim()}` : ''
    }`;

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(buildDraft());
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
    const subject = encodeURIComponent(`Portfolio inquiry from ${name.trim()}`);
    const body = encodeURIComponent(buildDraft());
    window.location.href = `mailto:${data.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-black/10 dark:border-white/10 pb-3 space-y-1">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          {data.contact.sectionLabel}
        </div>
        <h3 className="text-2xl font-extrabold tracking-tight">
          {data.contact.headlinePart1} {data.contact.headlinePart2} {data.contact.headlinePart3}
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {data.contact.supportingText}
        </p>
      </div>

      {/* Direct links */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-black/12 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] font-mono text-xs hover:bg-black/[0.07] dark:hover:bg-white/[0.1] transition-colors"
        >
          {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedEmail ? 'Copied Email' : data.contact.email}
        </button>

        <a
          href={data.contact.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/12 dark:border-white/15 text-xs font-medium hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
        >
          <Linkedin className="w-3.5 h-3.5" />
          LinkedIn
        </a>

        <a
          href={data.contact.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/12 dark:border-white/15 text-xs font-medium hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
        >
          <Github className="w-3.5 h-3.5" />
          GitHub
        </a>

        {data.settings?.resumeUrl && (
          <a
            href={data.settings.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/12 dark:border-white/15 text-xs font-medium hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Resume
          </a>
        )}
      </div>

      {/* Mail composer form */}
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="contact-name" className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#1E1E22] text-sm outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-white"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="contact-email" className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@company.com"
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#1E1E22] text-sm outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="contact-message" className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about the role, project, or collaboration idea..."
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#1E1E22] text-sm outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-white resize-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        {sent && !error && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            Opening your mail app — or copy the draft below if needed.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111111] dark:bg-[#F5F5F2] text-white dark:text-[#111111] font-mono text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            <Send className="w-3.5 h-3.5" />
            Compose Email
          </button>

          <button
            type="button"
            onClick={handleCopyDraft}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-black/15 dark:border-white/15 font-mono text-xs uppercase tracking-wider hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
          >
            {copiedDraft ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedDraft ? 'Draft Copied' : 'Copy Draft'}
          </button>
        </div>
      </form>
    </div>
  );
};
