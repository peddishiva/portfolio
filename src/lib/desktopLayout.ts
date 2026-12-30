import type { PortfolioData } from '../types';

export type DesktopWindowKind =
  | 'project'
  | 'about'
  | 'projects-index'
  | 'toolkit'
  | 'experience'
  | 'community'
  | 'credentials'
  | 'education'
  | 'languages'
  | 'contact';

export type DesktopArtworkVariant =
  | 'call-auditor'
  | 'career-advisor'
  | 'simpbook'
  | 'job-radar'
  | 'zunesha'
  | 'autodevops'
  | 'jarvis'
  | 'fraud-detector'
  | 'infosys'
  | 'ecnodev'
  | 'gdgoc'
  | 'hackathon'
  | 'arcade'
  | 'gcp'
  | 'oracle'
  | 'nptel'
  | 'salesforce'
  | 'accenture'
  | 'supabase'
  | 'about'
  | 'toolkit'
  | 'credentials'
  | 'education'
  | 'languages'
  | 'contact';

export interface DesktopPosition {
  /** Center X in viewport percentage (0-100). */
  x: number;
  /** Center Y in viewport percentage (0-100). */
  y: number;
}

export interface DesktopItem {
  id: string;
  label: string;
  subtitle?: string;
  kind: DesktopWindowKind;
  artwork: DesktopArtworkVariant;
  shape: 'square' | 'wide' | 'portrait';
  defaultPosition: DesktopPosition;
  /** Text ink tone matching the underlying portrait luminance at default position. */
  labelTone: 'dark' | 'light';
  /** Reference ID for project item, credential item, or toolkit category. */
  refId?: string;
  /** Optional admin-configured custom thumbnail image URL. */
  imageUrl?: string;
  /** Optional admin-configured video URL shown paused inside the opened window. */
  videoUrl?: string;
  /** Optional admin-configured visibility flag. */
  hidden?: boolean;
  /** Optional admin-configured display order. */
  order?: number;
  /** True when created by the admin from /admin/desktop. */
  isCustom?: boolean;
  /** Optional external URL opened in a new tab instead of a window. */
  externalUrl?: string;
}

export const CUSTOM_ICON_WINDOW_TARGETS: {
  value: DesktopWindowKind;
  label: string;
}[] = [
  { value: 'projects-index', label: 'All Projects Window' },
  { value: 'project', label: 'Specific Project Window' },
  { value: 'about', label: 'About Me Window' },
  { value: 'experience', label: 'Experience Window' },
  { value: 'toolkit', label: 'Tech Stack Window' },
  { value: 'credentials', label: 'Credentials Window' },
  { value: 'community', label: 'Leadership / Hackathon Window' },
  { value: 'education', label: 'Education Window' },
  { value: 'languages', label: 'Languages Window' },
  { value: 'contact', label: 'Get In Touch Window' },
];

export const CUSTOM_ICON_ARTWORK_OPTIONS: {
  value: DesktopArtworkVariant;
  label: string;
}[] = [
  { value: 'about', label: 'Document Card' },
  { value: 'career-advisor', label: 'Blue App Card' },
  { value: 'call-auditor', label: 'Dark Audio Card' },
  { value: 'simpbook', label: 'Simpbook Ledger Card' },
  { value: 'job-radar', label: 'Job Radar Monitor' },
  { value: 'zunesha', label: 'Zunesha Focus Card' },
  { value: 'autodevops', label: 'AutoDevOps Pipeline' },
  { value: 'jarvis', label: 'Orb Glow Icon' },
  { value: 'fraud-detector', label: 'Chart Sheet' },
  { value: 'infosys', label: 'Royal Blue Tile' },
  { value: 'toolkit', label: '4-Tile Grid' },
  { value: 'credentials', label: 'Archive Card' },
  { value: 'gdgoc', label: 'Clean White Badge' },
  { value: 'hackathon', label: 'Dark Event Card' },
  { value: 'education', label: 'Academic Card' },
  { value: 'languages', label: 'Script Grid' },
  { value: 'contact', label: 'Mail App Icon' },
];

const EXTRA_SLOT_CANDIDATES: DesktopPosition[] = [
  { x: 10, y: 20 },
  { x: 89, y: 22 },
  { x: 10, y: 52 },
  { x: 89, y: 40 },
  { x: 12, y: 74 },
  { x: 89, y: 62 },
  { x: 35, y: 15 },
  { x: 66, y: 16 },
  { x: 90, y: 76 },
  { x: 32, y: 76 },
  { x: 69, y: 76 },
];

export function findFreeDesktopSlot(existing: DesktopItem[]): DesktopPosition {
  for (const candidate of EXTRA_SLOT_CANDIDATES) {
    const collides = existing.some(
      (item) =>
        Math.abs(item.defaultPosition.x - candidate.x) < 10 &&
        Math.abs(item.defaultPosition.y - candidate.y) < 12
    );
    if (!collides) return { ...candidate };
  }
  return clampIconPosition({ x: 12 + ((existing.length * 7) % 76), y: 18 + ((existing.length * 9) % 55) });
}

export interface LaunchOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DesktopWindowState {
  id: string;
  kind: DesktopWindowKind;
  title: string;
  refId?: string;
  videoUrl?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  maximized: boolean;
  minimized: boolean;
  launchOrigin?: LaunchOriginRect;
}

export interface ViewportBounds {
  width: number;
  height: number;
}

export const DESKTOP_BOUNDS = {
  minXPercent: 5,
  maxXPercent: 95,
  minYPercent: 7,
  maxYPercent: 81,
};

export function clampIconPosition(pos: DesktopPosition): DesktopPosition {
  return {
    x: Math.min(DESKTOP_BOUNDS.maxXPercent, Math.max(DESKTOP_BOUNDS.minXPercent, pos.x)),
    y: Math.min(DESKTOP_BOUNDS.maxYPercent, Math.max(DESKTOP_BOUNDS.minYPercent, pos.y)),
  };
}

export function buildDesktopItems(data: PortfolioData): DesktopItem[] {
  const projects = data.projects.items;
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const findProjectByKeywords = (
    keywords: string[],
    fallbackId?: string,
    fallbackIndex?: number,
    githubKeywords?: string[]
  ) => {
    const byKeyword = projects.find((p) => {
      const title = p.title.toLowerCase();
      return keywords.some((kw) => title.includes(kw));
    });
    if (byKeyword) return byKeyword;
    if (githubKeywords?.length) {
      const byRepo = projects.find((p) => {
        const gh = (p.githubUrl ?? '').toLowerCase();
        return githubKeywords.some((kw) => gh.includes(kw));
      });
      if (byRepo) return byRepo;
    }
    if (fallbackId) {
      const byId = projectMap.get(fallbackId);
      if (byId) return byId;
    }
    return typeof fallbackIndex === 'number' ? projects[fallbackIndex] : undefined;
  };

  const shortDesktopTitle = (title: string) => {
    const head = (title.split(/\s+[–—]\s+/)[0] ?? title).trim();
    return head.length >= 4 ? head : title;
  };

  const callAuditor = findProjectByKeywords(['call auditor'], 'proj-1', 0, ['call-auditor']);
  const careerAdvisor = findProjectByKeywords(['career advisor'], 'proj-2', 1, ['career-advisor']);
  const simpbook = findProjectByKeywords(['simpbook', 'digital khata', 'khata'], 'proj-6', undefined, ['simpbook']);
  const jobRadar = findProjectByKeywords(['job radar', 'job-radar'], undefined, undefined, ['/job-radar']);
  const zunesha = findProjectByKeywords(['zunesha'], 'proj-5', undefined, ['/zunesha']);
  const autoDevOps = findProjectByKeywords(['autodevops', 'auto devops'], 'proj-7', undefined, ['autodevops_ai', 'autodevops']);

  const items: DesktopItem[] = [];

  // Left cluster (overlapping portrait-hugging Finder composition)
  if (callAuditor) {
    items.push({
      id: 'icon-proj-1',
      label: callAuditor.title,
      subtitle: 'Speech & RAG',
      kind: 'project',
      artwork: 'call-auditor',
      shape: 'wide',
      defaultPosition: { x: 39, y: 28 },
      labelTone: 'light',
      refId: callAuditor.id,
    });
  }

  if (simpbook) {
    items.push({
      id: 'icon-simpbook',
      label: simpbook.title,
      subtitle: 'Smart Digital Khata',
      kind: 'project',
      artwork: 'simpbook',
      shape: 'portrait',
      defaultPosition: { x: 22, y: 22 },
      labelTone: 'light',
      refId: simpbook.id,
    });
  }

  if (zunesha) {
    items.push({
      id: 'icon-zunesha',
      label: shortDesktopTitle(zunesha.title),
      subtitle: 'Focus & Wellbeing',
      kind: 'project',
      artwork: 'zunesha',
      shape: 'portrait',
      defaultPosition: { x: 21, y: 40 },
      labelTone: 'light',
      refId: zunesha.id,
    });
  }

  items.push({
    id: 'icon-exp-1',
    label: 'INFOSYS AI',
    subtitle: 'Intern 6.0',
    kind: 'experience',
    artwork: 'infosys',
    shape: 'square',
    defaultPosition: { x: 31, y: 20 },
    labelTone: 'light',
    refId: 'exp-1',
  });

  if (careerAdvisor) {
    items.push({
      id: 'icon-proj-2',
      label: 'CAREER ADVISOR',
      subtitle: 'Next.js · FastAPI',
      kind: 'project',
      artwork: 'career-advisor',
      shape: 'square',
      defaultPosition: { x: 39, y: 40 },
      labelTone: 'light',
      refId: careerAdvisor.id,
    });
  }

  if (jobRadar) {
    items.push({
      id: 'icon-job-radar',
      label: shortDesktopTitle(jobRadar.title),
      subtitle: 'Live Job Monitoring',
      kind: 'project',
      artwork: 'job-radar',
      shape: 'wide',
      defaultPosition: { x: 77, y: 31 },
      labelTone: 'light',
      refId: jobRadar.id,
    });
  }

  if (autoDevOps) {
    items.push({
      id: 'icon-autodevops',
      label: shortDesktopTitle(autoDevOps.title),
      subtitle: 'AI DevOps · n8n',
      kind: 'project',
      artwork: 'autodevops',
      shape: 'square',
      defaultPosition: { x: 59, y: 67 },
      labelTone: 'light',
      refId: autoDevOps.id,
    });
  }

  items.push({
    id: 'icon-credentials',
    label: `${data.signals.credentials.length} CREDENTIALS`,
    subtitle: 'Verified Archive',
    kind: 'credentials',
    artwork: 'credentials',
    shape: 'wide',
    defaultPosition: { x: 24, y: 66 },
    labelTone: 'light',
  });

  // Across the portrait cluster
  items.push({
    id: 'icon-community',
    label: 'GDGoC LEAD',
    subtitle: 'Campus Mentor',
    kind: 'community',
    artwork: 'gdgoc',
    shape: 'square',
    defaultPosition: { x: 47, y: 36 },
    labelTone: 'light',
  });

  items.push({
    id: 'icon-education',
    label: 'B.TECH AI-ML',
    subtitle: 'CMRIT 2023–27',
    kind: 'education',
    artwork: 'education',
    shape: 'square',
    defaultPosition: { x: 30, y: 53 },
    labelTone: 'light',
  });

  items.push({
    id: 'icon-toolkit',
    label: 'TECH STACK',
    subtitle: `${data.toolkit.categories.length} Domains`,
    kind: 'toolkit',
    artwork: 'toolkit',
    shape: 'square',
    defaultPosition: { x: 49, y: 49 },
    labelTone: 'light',
  });

  items.push({
    id: 'icon-languages',
    label: `${data.signals.languages.length} LANGUAGES`,
    subtitle: 'EN · TE · HI · JA',
    kind: 'languages',
    artwork: 'languages',
    shape: 'square',
    defaultPosition: { x: 40, y: 58 },
    labelTone: 'light',
  });

  // Right and lower clusters
  items.push({
    id: 'icon-about',
    label: 'ABOUT.TXT',
    subtitle: data.personal.displayName,
    kind: 'about',
    artwork: 'about',
    shape: 'portrait',
    defaultPosition: { x: 66, y: 17 },
    labelTone: 'light',
  });

  items.push({
    id: 'icon-hackathon',
    label: 'KLH 24H HACK',
    subtitle: 'Smart AI Recruiter',
    kind: 'community',
    artwork: 'hackathon',
    shape: 'wide',
    defaultPosition: { x: 82, y: 44 },
    labelTone: 'light',
    refId: 'hackathon',
  });

  items.push({
    id: 'icon-contact',
    label: 'EMAIL ME',
    subtitle: 'Open to Work',
    kind: 'contact',
    artwork: 'contact',
    shape: 'square',
    defaultPosition: { x: 89, y: 56 },
    labelTone: 'light',
  });

  const overrides = data.settings?.iconOverrides ?? {};
  const merged = items.map((item, idx) => {
    const ov = overrides[item.id];
    if (!ov) {
      return { ...item, hidden: false, order: idx };
    }
    return {
      ...item,
      label: ov.label || item.label,
      subtitle: ov.subtitle || item.subtitle,
      imageUrl: ov.imageUrl || undefined,
      videoUrl: ov.videoUrl || undefined,
      hidden: Boolean(ov.hidden),
      order: typeof ov.order === 'number' ? ov.order : idx,
    };
  });

  // Append custom admin-created Home-Screen icons stored in site_settings.icon_overrides
  let customIdx = merged.length;
  for (const [id, ov] of Object.entries(overrides)) {
    if (!ov?.isCustom || !ov.label?.trim()) continue;
    const isExternal = ov.targetType === 'external' && Boolean(ov.href);
    const kind = (ov.windowKind as DesktopWindowKind) || (isExternal ? 'contact' : 'projects-index');
    const artwork = (ov.artwork as DesktopArtworkVariant) || (isExternal ? 'contact' : 'about');
    const shape = ov.shape || 'square';
    const autoPos = findFreeDesktopSlot(merged);
    const defaultPosition = clampIconPosition({
      x: typeof ov.posX === 'number' ? ov.posX : autoPos.x,
      y: typeof ov.posY === 'number' ? ov.posY : autoPos.y,
    });

    merged.push({
      id,
      label: ov.label.trim(),
      subtitle: ov.subtitle?.trim() || (isExternal ? 'External Link' : undefined),
      kind,
      artwork,
      shape,
      defaultPosition,
      labelTone: ov.labelTone === 'light' ? 'light' : 'dark',
      refId: !isExternal ? ov.refId : undefined,
      imageUrl: ov.imageUrl || undefined,
      videoUrl: !isExternal ? ov.videoUrl || undefined : undefined,
      hidden: Boolean(ov.hidden),
      order: typeof ov.order === 'number' ? ov.order : customIdx,
      isCustom: true,
      externalUrl: isExternal ? ov.href : undefined,
    });
    customIdx += 1;
  }

  const deletedSet = new Set<string>(data.settings?.uiCopy?.deletedDesktopIds ?? []);
  merged.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return merged.filter((item) => !deletedSet.has(item.id) && !item.hidden);
}

/**
 * Returns ALL non-deleted desktop icons (including hidden ones) with admin overrides applied,
 * preserving display order so the admin Desktop Editor can toggle visibility, reorder, or delete.
 */
export function buildAllDesktopItemsWithOverrides(data: PortfolioData): DesktopItem[] {
  const withoutFilterData: PortfolioData = {
    ...data,
    settings: data.settings
      ? {
          ...data.settings,
          iconOverrides: Object.fromEntries(
            Object.entries(data.settings.iconOverrides).map(([id, ov]) => [
              id,
              { ...ov, hidden: false },
            ])
          ),
        }
      : undefined,
  };
  const base = buildDesktopItems(withoutFilterData);
  const overrides = data.settings?.iconOverrides ?? {};
  return base.map((item, idx) => ({
    ...item,
    hidden: Boolean(overrides[item.id]?.hidden),
    order: typeof overrides[item.id]?.order === 'number' ? overrides[item.id]!.order : idx,
  }));
}

/**
 * Returns built-in desktop icons that were permanently deleted from the desktop
 * so the admin can safely restore them without affecting underlying portfolio records.
 */
export function buildDeletedBuiltinDesktopItems(data: PortfolioData): DesktopItem[] {
  const deletedIds = data.settings?.uiCopy?.deletedDesktopIds ?? [];
  if (deletedIds.length === 0) return [];
  const deletedSet = new Set<string>(deletedIds);
  const fullData: PortfolioData = {
    ...data,
    settings: data.settings
      ? {
          ...data.settings,
          iconOverrides: {},
          uiCopy: {
            ...data.settings.uiCopy,
            deletedDesktopIds: [],
          },
        }
      : undefined,
  };
  return buildDesktopItems(fullData).filter((item) => deletedSet.has(item.id));
}

export function buildDefaultPositions(items: DesktopItem[]): Record<string, DesktopPosition> {
  const map: Record<string, DesktopPosition> = {};
  for (const item of items) {
    map[item.id] = { ...item.defaultPosition };
  }
  return map;
}

/** Raised Dock footprint: 50px bottom offset + 66px Dock height = 116px. */
export const DOCK_FOOTPRINT_PX = 116;
export const DOCK_WINDOW_CLEARANCE_PX = 16;
export const DOCK_RESERVED_BOTTOM_PX = DOCK_FOOTPRINT_PX + DOCK_WINDOW_CLEARANCE_PX;

export const COMPACT_WIDTH_BREAKPOINT = 768;
export const COMPACT_HEIGHT_BREAKPOINT = 520;

/**
 * Unified responsive mode check used by all desktop/mobile components.
 * Treats portrait phones (<768px wide) AND landscape phones (<520px tall,
 * including devices wider than 768px such as 844x390) as compact mobile mode.
 */
export function isCompactViewport(width: number, height: number): boolean {
  return width < COMPACT_WIDTH_BREAKPOINT || height < COMPACT_HEIGHT_BREAKPOINT;
}

/**
 * Shortens overly long project labels for the 3-column mobile grid only.
 * Full project titles remain preserved inside project windows and on desktop.
 */
export function getMobileIconLabel(item: Pick<DesktopItem, 'label'>): string {
  const raw = item.label.trim();
  const head = raw.split(/\s+[–—]\s+/)[0]?.trim() || raw;
  if (head.length <= 18) return head;
  const words = head.split(/\s+/);
  if (words.length <= 2) return head;
  return words.slice(0, 2).join(' ');
}

/** Computes safe bottom offset for compact windows above the measured Dock with >= 8px gap. */
export function computeCompactWindowBottomPx(
  dockTotalClearancePx: number,
  minClearancePx = 10
): number {
  const safeDock = Number.isFinite(dockTotalClearancePx) ? Math.max(0, dockTotalClearancePx) : 72;
  const safeGap = Math.max(8, minClearancePx);
  return Math.round(safeDock + safeGap);
}

export function bringIconToFront(stackOrder: string[], id: string): string[] {
  const filtered = stackOrder.filter((itemId) => itemId !== id);
  filtered.push(id);
  return filtered;
}

export function getIconStackZIndex(
  stackOrder: string[],
  id: string,
  baseZ = 10,
  maxZ = 31
): number {
  const idx = stackOrder.indexOf(id);
  if (idx === -1) return baseZ;
  if (stackOrder.length <= 1) return baseZ;
  const span = Math.max(0, maxZ - baseZ);
  if (idx < span) return baseZ + idx;
  return maxZ;
}

export function getWindowDefaults(
  kind: DesktopWindowKind,
  viewport: ViewportBounds
): { width: number; height: number } {
  const vw = Math.max(360, viewport.width);
  const vh = Math.max(500, viewport.height);
  const maxAllowedW = Math.max(320, vw - 48);
  const maxAllowedH = Math.max(280, vh - DOCK_RESERVED_BOTTOM_PX - 24);

  if (kind === 'project') {
    const width = Math.round(Math.min(maxAllowedW, Math.min(720, Math.max(460, vw * 0.4))));
    const height = Math.round(Math.min(maxAllowedH, Math.min(680, Math.max(440, vh * 0.6))));
    return { width, height };
  }

  const presets: Record<Exclude<DesktopWindowKind, 'project'>, { w: number; h: number }> = {
    'projects-index': { w: 740, h: 540 },
    about: { w: 620, h: 540 },
    toolkit: { w: 720, h: 540 },
    experience: { w: 680, h: 560 },
    community: { w: 680, h: 540 },
    credentials: { w: 720, h: 560 },
    education: { w: 580, h: 460 },
    languages: { w: 520, h: 400 },
    contact: { w: 620, h: 610 },
  };

  const preset = presets[kind];
  return {
    width: Math.min(preset.w, maxAllowedW),
    height: Math.min(preset.h, maxAllowedH),
  };
}

export function getNextZIndex(windows: DesktopWindowState[]): number {
  if (windows.length === 0) return 40;
  return Math.max(...windows.map((w) => w.zIndex)) + 1;
}

export function clampWindowPosition(
  x: number,
  y: number,
  width: number,
  viewport: ViewportBounds
): { x: number; y: number } {
  const minX = 16 - Math.floor(width * 0.4);
  const maxX = Math.max(minX, viewport.width - Math.floor(width * 0.55));
  const minY = 24;
  const maxY = Math.max(minY, viewport.height - DOCK_RESERVED_BOTTOM_PX);
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

const PROJECT_ORIGIN_ANCHORS: { xPct: number; yPct: number }[] = [
  { xPct: 0.14, yPct: 0.11 },
  { xPct: 0.45, yPct: 0.12 },
  { xPct: 0.28, yPct: 0.16 },
  { xPct: 0.51, yPct: 0.19 },
  { xPct: 0.18, yPct: 0.21 },
  { xPct: 0.37, yPct: 0.09 },
];

export function computeProjectWindowOrigin(
  id: string,
  width: number,
  height: number,
  viewport: ViewportBounds,
  openCount: number
): { x: number; y: number } {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const anchor = PROJECT_ORIGIN_ANCHORS[(hash + openCount) % PROJECT_ORIGIN_ANCHORS.length];
  const rawX = Math.round(viewport.width * anchor.xPct);
  const maxTopForFullHeight = Math.max(24, viewport.height - DOCK_RESERVED_BOTTOM_PX - height);
  const rawY = Math.round(Math.min(maxTopForFullHeight, viewport.height * anchor.yPct));
  return clampWindowPosition(
    Math.min(rawX, Math.max(24, viewport.width - width - 24)),
    rawY,
    width,
    viewport
  );
}

export interface OpenWindowParams {
  id: string;
  kind: DesktopWindowKind;
  title: string;
  refId?: string;
  videoUrl?: string;
  launchOrigin?: LaunchOriginRect;
}

export function openWindowState(
  windows: DesktopWindowState[],
  params: OpenWindowParams,
  viewport: ViewportBounds
): DesktopWindowState[] {
  const existing = windows.find((w) => w.id === params.id);
  const nextZ = getNextZIndex(windows);

  if (existing) {
    return windows.map((w) =>
      w.id === params.id
        ? {
            ...w,
            zIndex: nextZ,
            minimized: false,
            refId: params.refId ?? w.refId,
            videoUrl: params.videoUrl !== undefined ? params.videoUrl : w.videoUrl,
            title: params.title,
            launchOrigin: params.launchOrigin ?? w.launchOrigin,
          }
        : w
    );
  }

  const { width, height } = getWindowDefaults(params.kind, viewport);
  const clamped =
    params.kind === 'project'
      ? computeProjectWindowOrigin(params.id, width, height, viewport, windows.length)
      : (() => {
          const cascade = (windows.length % 5) * 26;
          const centeredX = Math.round((viewport.width - width) / 2) + cascade - 20;
          const maxTop = Math.max(24, viewport.height - DOCK_RESERVED_BOTTOM_PX - height);
          const centeredY = Math.round(
            Math.min(maxTop, (viewport.height - DOCK_RESERVED_BOTTOM_PX - height) / 2 + cascade)
          );
          return clampWindowPosition(centeredX, centeredY, width, viewport);
        })();

  return [
    ...windows,
    {
      id: params.id,
      kind: params.kind,
      title: params.title,
      refId: params.refId,
      videoUrl: params.videoUrl,
      x: clamped.x,
      y: clamped.y,
      width,
      height,
      zIndex: nextZ,
      maximized: false,
      minimized: false,
      launchOrigin: params.launchOrigin,
    },
  ];
}

export function closeWindowState(
  windows: DesktopWindowState[],
  id: string
): DesktopWindowState[] {
  return windows.filter((w) => w.id !== id);
}

export function closeTopWindowState(windows: DesktopWindowState[]): DesktopWindowState[] {
  const visible = windows.filter((w) => !w.minimized);
  if (visible.length === 0) return windows;
  const top = visible.reduce((prev, curr) => (curr.zIndex > prev.zIndex ? curr : prev));
  return windows.filter((w) => w.id !== top.id);
}

export function minimizeWindowState(
  windows: DesktopWindowState[],
  id: string
): DesktopWindowState[] {
  return windows.map((w) => (w.id === id ? { ...w, minimized: true } : w));
}

export function restoreWindowState(
  windows: DesktopWindowState[],
  id: string
): DesktopWindowState[] {
  const existing = windows.find((w) => w.id === id);
  if (!existing) return windows;
  const nextZ = getNextZIndex(windows);
  return windows.map((w) =>
    w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w
  );
}

export function focusWindowState(
  windows: DesktopWindowState[],
  id: string
): DesktopWindowState[] {
  const existing = windows.find((w) => w.id === id);
  if (!existing) return windows;
  const maxZ = Math.max(...windows.map((w) => w.zIndex));
  if (existing.zIndex === maxZ && !existing.minimized) return windows;
  return windows.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: maxZ + 1 } : w));
}

export function moveWindowState(
  windows: DesktopWindowState[],
  id: string,
  x: number,
  y: number,
  viewport: ViewportBounds
): DesktopWindowState[] {
  return windows.map((w) => {
    if (w.id !== id || w.maximized) return w;
    const clamped = clampWindowPosition(x, y, w.width, viewport);
    return { ...w, x: clamped.x, y: clamped.y };
  });
}

export function toggleMaximizeWindowState(
  windows: DesktopWindowState[],
  id: string
): DesktopWindowState[] {
  const nextZ = getNextZIndex(windows);
  return windows.map((w) =>
    w.id === id ? { ...w, maximized: !w.maximized, zIndex: nextZ } : w
  );
}

export const MIN_WINDOW_WIDTH = 360;
export const MIN_WINDOW_HEIGHT = 280;

export function resizeWindowState(
  windows: DesktopWindowState[],
  id: string,
  width: number,
  height: number,
  viewport: ViewportBounds
): DesktopWindowState[] {
  return windows.map((w) => {
    if (w.id !== id || w.maximized) return w;
    const maxW = Math.max(MIN_WINDOW_WIDTH, viewport.width - 24);
    const maxH = Math.max(MIN_WINDOW_HEIGHT, viewport.height - DOCK_RESERVED_BOTTOM_PX - 16);
    const nextWidth = Math.round(Math.min(maxW, Math.max(MIN_WINDOW_WIDTH, width)));
    const nextHeight = Math.round(Math.min(maxH, Math.max(MIN_WINDOW_HEIGHT, height)));
    const clamped = clampWindowPosition(w.x, w.y, nextWidth, viewport);
    return {
      ...w,
      width: nextWidth,
      height: nextHeight,
      x: clamped.x,
      y: clamped.y,
    };
  });
}

export function clampAllWindowsToViewport(
  windows: DesktopWindowState[],
  viewport: ViewportBounds
): DesktopWindowState[] {
  const maxW = Math.max(320, viewport.width - 32);
  const maxH = Math.max(260, viewport.height - DOCK_RESERVED_BOTTOM_PX - 16);
  let changed = false;

  const next = windows.map((w) => {
    if (w.maximized) return w;
    const width = Math.min(w.width, maxW);
    const height = Math.min(w.height, maxH);
    const clamped = clampWindowPosition(w.x, w.y, width, viewport);
    if (
      width !== w.width ||
      height !== w.height ||
      clamped.x !== w.x ||
      clamped.y !== w.y
    ) {
      changed = true;
      return { ...w, width, height, x: clamped.x, y: clamped.y };
    }
    return w;
  });

  return changed ? next : windows;
}

export function isDragDistanceExceeded(
  startX: number,
  startY: number,
  currentX: number,
  currentY: number,
  thresholdPx = 5
): boolean {
  const dx = currentX - startX;
  const dy = currentY - startY;
  return Math.hypot(dx, dy) > thresholdPx;
}

export function formatIstTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return '';
  }
}
