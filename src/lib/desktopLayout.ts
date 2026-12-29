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
  /** Optional admin-configured visibility flag. */
  hidden?: boolean;
  /** Optional admin-configured display order. */
  order?: number;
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

  const p1 = projectMap.get('proj-1') ?? projects[0];
  const p2 = projectMap.get('proj-2') ?? projects[1];

  const items: DesktopItem[] = [];

  // Left inner cluster hugging the portrait profile
  if (p1) {
    items.push({
      id: 'icon-proj-1',
      label: p1.title,
      subtitle: 'Speech & RAG',
      kind: 'project',
      artwork: 'call-auditor',
      shape: 'wide',
      defaultPosition: { x: 24, y: 21 },
      labelTone: 'dark',
      refId: p1.id,
    });
  }

  items.push({
    id: 'icon-exp-1',
    label: 'INFOSYS AI',
    subtitle: 'Intern 6.0',
    kind: 'experience',
    artwork: 'infosys',
    shape: 'square',
    defaultPosition: { x: 16, y: 37 },
    labelTone: 'dark',
    refId: 'exp-1',
  });

  if (p2) {
    items.push({
      id: 'icon-proj-2',
      label: 'CAREER ADVISOR',
      subtitle: 'Next.js · FastAPI',
      kind: 'project',
      artwork: 'career-advisor',
      shape: 'square',
      defaultPosition: { x: 26, y: 46 },
      labelTone: 'dark',
      refId: p2.id,
    });
  }

  items.push({
    id: 'icon-credentials',
    label: `${data.signals.credentials.length} CREDENTIALS`,
    subtitle: 'Verified Archive',
    kind: 'credentials',
    artwork: 'credentials',
    shape: 'wide',
    defaultPosition: { x: 20, y: 66 },
    labelTone: 'dark',
  });

  // Hair & back-of-head cluster (white labels over dark silhouette!)

  items.push({
    id: 'icon-community',
    label: 'GDGoC LEAD',
    subtitle: 'Campus Mentor',
    kind: 'community',
    artwork: 'gdgoc',
    shape: 'square',
    defaultPosition: { x: 58, y: 49 },
    labelTone: 'light',
  });

  // Neck & shoulder cluster
  items.push({
    id: 'icon-education',
    label: 'B.TECH AI-ML',
    subtitle: 'CMRIT 2023–27',
    kind: 'education',
    artwork: 'education',
    shape: 'square',
    defaultPosition: { x: 42, y: 69 },
    labelTone: 'dark',
  });

  items.push({
    id: 'icon-toolkit',
    label: 'TECH STACK',
    subtitle: `${data.toolkit.categories.length} Domains`,
    kind: 'toolkit',
    artwork: 'toolkit',
    shape: 'square',
    defaultPosition: { x: 51, y: 74 },
    labelTone: 'light',
  });

  items.push({
    id: 'icon-languages',
    label: `${data.signals.languages.length} LANGUAGES`,
    subtitle: 'EN · TE · HI · JA',
    kind: 'languages',
    artwork: 'languages',
    shape: 'square',
    defaultPosition: { x: 60, y: 67 },
    labelTone: 'dark',
  });

  // Right creative cluster
  items.push({
    id: 'icon-about',
    label: 'ABOUT.TXT',
    subtitle: data.personal.displayName,
    kind: 'about',
    artwork: 'about',
    shape: 'portrait',
    defaultPosition: { x: 76, y: 28 },
    labelTone: 'dark',
  });

  items.push({
    id: 'icon-hackathon',
    label: 'KLH 24H HACK',
    subtitle: 'Smart AI Recruiter',
    kind: 'community',
    artwork: 'hackathon',
    shape: 'wide',
    defaultPosition: { x: 79, y: 51 },
    labelTone: 'dark',
    refId: 'hackathon',
  });

  items.push({
    id: 'icon-contact',
    label: 'EMAIL ME',
    subtitle: 'Open to Work',
    kind: 'contact',
    artwork: 'contact',
    shape: 'square',
    defaultPosition: { x: 79, y: 72 },
    labelTone: 'dark',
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
      hidden: Boolean(ov.hidden),
      order: typeof ov.order === 'number' ? ov.order : idx,
    };
  });

  merged.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return merged.filter((item) => !item.hidden);
}

/**
 * Returns ALL desktop icons (including hidden ones) with admin overrides applied,
 * preserving display order so the admin Desktop Editor can toggle visibility & reorder.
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

export function buildDefaultPositions(items: DesktopItem[]): Record<string, DesktopPosition> {
  const map: Record<string, DesktopPosition> = {};
  for (const item of items) {
    map[item.id] = { ...item.defaultPosition };
  }
  return map;
}

export function getWindowDefaults(
  kind: DesktopWindowKind,
  viewport: ViewportBounds
): { width: number; height: number } {
  const vw = Math.max(360, viewport.width);
  const vh = Math.max(500, viewport.height);

  const presets: Record<DesktopWindowKind, { w: number; h: number }> = {
    project: { w: 780, h: 580 },
    'projects-index': { w: 760, h: 540 },
    about: { w: 660, h: 540 },
    toolkit: { w: 740, h: 540 },
    experience: { w: 720, h: 560 },
    community: { w: 700, h: 540 },
    credentials: { w: 760, h: 580 },
    education: { w: 600, h: 460 },
    languages: { w: 540, h: 400 },
    contact: { w: 650, h: 630 },
  };

  const preset = presets[kind];
  return {
    width: Math.min(preset.w, vw - 48),
    height: Math.min(preset.h, vh - 120),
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
  const maxY = Math.max(minY, viewport.height - 116);
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

export interface OpenWindowParams {
  id: string;
  kind: DesktopWindowKind;
  title: string;
  refId?: string;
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
            title: params.title,
            launchOrigin: params.launchOrigin ?? w.launchOrigin,
          }
        : w
    );
  }

  const { width, height } = getWindowDefaults(params.kind, viewport);
  const cascade = (windows.length % 5) * 26;
  const centeredX = Math.round((viewport.width - width) / 2) + cascade - 20;
  const centeredY = Math.round((viewport.height - height) / 2) + cascade - 28;
  const clamped = clampWindowPosition(centeredX, centeredY, width, viewport);

  return [
    ...windows,
    {
      id: params.id,
      kind: params.kind,
      title: params.title,
      refId: params.refId,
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
    const maxH = Math.max(MIN_WINDOW_HEIGHT, viewport.height - 110);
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
  const maxH = Math.max(260, viewport.height - 116);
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
