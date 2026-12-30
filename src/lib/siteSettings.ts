import type {
  CustomDockItem,
  DesktopIconOverride,
  DockConfig,
  DockIconOverride,
  IconSizeSettings,
  SiteSettings,
  SiteUiCopy,
} from '../types';

export const DEFAULT_HOME_ICON_SIZE = 60;
export const HOME_ICON_SIZE_MIN = 40;
export const HOME_ICON_SIZE_MAX = 96;

export const DEFAULT_DOCK_ICON_SIZE = 40;
export const DOCK_ICON_SIZE_MIN = 32;
export const DOCK_ICON_SIZE_MAX = 64;

export const BUILTIN_DESKTOP_ICON_IDS = [
  'icon-proj-1',
  'icon-simpbook',
  'icon-job-radar',
  'icon-zunesha',
  'icon-autodevops',
  'icon-exp-1',
  'icon-proj-2',
  'icon-credentials',
  'icon-community',
  'icon-education',
  'icon-toolkit',
  'icon-languages',
  'icon-about',
  'icon-hackathon',
  'icon-contact',
] as const;

const VALID_BUILTIN_DESKTOP_ID_SET = new Set<string>(BUILTIN_DESKTOP_ICON_IDS);

export const DEFAULT_WALLPAPER_URL = '/assets/aistudio/left_view_a3c56bf9.png';

export const SAFE_ACCENT_PRESETS = [
  { label: 'Finder Blue', hex: '#1D6DF3' },
  { label: 'Classic Blue', hex: '#0258D0' },
  { label: 'Graphite', hex: '#111111' },
  { label: 'Ocean Teal', hex: '#0F766E' },
  { label: 'Studio Violet', hex: '#7C3AED' },
  { label: 'Warm Amber', hex: '#C2410C' },
] as const;

export const DEFAULT_ACCENT_COLOR = SAFE_ACCENT_PRESETS[0].hex;

const SAFE_ACCENT_SET = new Set<string>(SAFE_ACCENT_PRESETS.map((p) => p.hex.toUpperCase()));

export interface DockCatalogItem {
  id: string;
  label: string;
  group: 'stack' | 'apps' | 'social' | 'utility';
  hideOnMobileDefault?: boolean;
  defaultBadgeText?: string;
  supportsHrefOverride?: boolean;
  actionLabel: string;
  editorHref?: string;
}

export const DOCK_ITEMS_CATALOG: DockCatalogItem[] = [
  {
    id: 'stack-py',
    label: 'Python & AI Core',
    group: 'stack',
    hideOnMobileDefault: true,
    defaultBadgeText: 'Py',
    actionLabel: 'Opens Tech Stack (Category 1)',
    editorHref: '/admin/skills',
  },
  {
    id: 'stack-nl',
    label: 'NLP & Applied AI',
    group: 'stack',
    hideOnMobileDefault: true,
    defaultBadgeText: 'Nl',
    actionLabel: 'Opens Tech Stack (Category 2)',
    editorHref: '/admin/skills',
  },
  {
    id: 'stack-fs',
    label: 'Full-Stack & APIs',
    group: 'stack',
    hideOnMobileDefault: true,
    defaultBadgeText: 'Fs',
    actionLabel: 'Opens Tech Stack (Category 3)',
    editorHref: '/admin/skills',
  },
  {
    id: 'stack-n8n',
    label: 'Automation & n8n',
    group: 'stack',
    hideOnMobileDefault: true,
    actionLabel: 'Opens Tech Stack (Category 4)',
    editorHref: '/admin/skills',
  },
  {
    id: 'app-projects',
    label: 'Projects',
    group: 'apps',
    actionLabel: 'Opens Projects Window',
    editorHref: '/admin/projects',
  },
  {
    id: 'app-about',
    label: 'About Me',
    group: 'apps',
    actionLabel: 'Opens About Me Window',
    editorHref: '/admin/profile',
  },
  {
    id: 'app-experience',
    label: 'Experience',
    group: 'apps',
    actionLabel: 'Opens Experience Window',
    editorHref: '/admin/experience',
  },
  {
    id: 'app-credentials',
    label: 'Credentials',
    group: 'apps',
    actionLabel: 'Opens Credentials Window',
    editorHref: '/admin/certifications',
  },
  {
    id: 'social-github',
    label: 'GitHub',
    group: 'social',
    supportsHrefOverride: true,
    actionLabel: 'External Link (Profile GitHub URL)',
    editorHref: '/admin/profile',
  },
  {
    id: 'social-linkedin',
    label: 'LinkedIn',
    group: 'social',
    hideOnMobileDefault: true,
    supportsHrefOverride: true,
    actionLabel: 'External Link (Profile LinkedIn URL)',
    editorHref: '/admin/profile',
  },
  {
    id: 'app-mail',
    label: 'Mail Me',
    group: 'social',
    actionLabel: 'Opens Get In Touch Window',
    editorHref: '/admin/profile',
  },
  {
    id: 'util-tidy',
    label: 'Tidy Desktop',
    group: 'utility',
    hideOnMobileDefault: true,
    actionLabel: 'Resets dragged Home-Screen icons',
  },
];

export const DEFAULT_DOCK_ORDER: string[] = DOCK_ITEMS_CATALOG.map((item) => item.id);
const VALID_DOCK_ID_SET = new Set<string>(DEFAULT_DOCK_ORDER);
const DOCK_CATALOG_MAP = new Map<string, DockCatalogItem>(
  DOCK_ITEMS_CATALOG.map((item) => [item.id, item])
);

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  wallpaperUrl: DEFAULT_WALLPAPER_URL,
  resumeUrl: undefined,
  accentColor: DEFAULT_ACCENT_COLOR,
  iconOverrides: {},
  dockConfig: {
    hiddenIds: [],
    deletedIds: [],
    order: [...DEFAULT_DOCK_ORDER],
    overrides: {},
    customItems: [],
  },
  uiCopy: {},
};

/**
 * Validates image/asset/document URLs: allows safe relative /assets/ paths or http(s):// URLs.
 * Rejects javascript:, data:, vbscript:, protocol-relative //, and malformed URLs.
 */
export function safeAssetUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/assets/') && !trimmed.includes('..') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Validates external navigation URLs (e.g. GitHub/LinkedIn dock links): allows only http(s):// URLs.
 */
export function safeExternalHttpUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeAccentColor(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_ACCENT_COLOR;
  const upper = raw.trim().toUpperCase();
  if (SAFE_ACCENT_SET.has(upper)) {
    return upper;
  }
  return DEFAULT_ACCENT_COLOR;
}

function sanitizeText(raw: unknown, maxLen: number): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

const VALID_WINDOW_KINDS = new Set([
  'project',
  'about',
  'projects-index',
  'toolkit',
  'experience',
  'community',
  'credentials',
  'education',
  'languages',
  'contact',
]);

const VALID_ARTWORK_VARIANTS = new Set([
  'call-auditor',
  'career-advisor',
  'simpbook',
  'job-radar',
  'zunesha',
  'autodevops',
  'jarvis',
  'fraud-detector',
  'infosys',
  'ecnodev',
  'gdgoc',
  'hackathon',
  'arcade',
  'gcp',
  'oracle',
  'nptel',
  'salesforce',
  'accenture',
  'supabase',
  'about',
  'toolkit',
  'credentials',
  'education',
  'languages',
  'contact',
]);

const VALID_ICON_SHAPES = new Set(['square', 'wide', 'portrait']);

export function normalizeIconOverrides(raw: unknown): Record<string, DesktopIconOverride> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, DesktopIconOverride> = {};

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const safeKey = key.trim().slice(0, 64);
    if (!safeKey || !/^[a-zA-Z0-9_-]+$/.test(safeKey)) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;

    const v = value as Record<string, unknown>;
    const override: DesktopIconOverride = {};
    const label = sanitizeText(v.label, 42);
    const subtitle = sanitizeText(v.subtitle, 48);
    const imageUrl = safeAssetUrl(v.imageUrl, '');
    const videoUrl = safeAssetUrl(v.videoUrl, '');

    if (label) override.label = label;
    if (subtitle) override.subtitle = subtitle;
    if (typeof v.hidden === 'boolean') override.hidden = v.hidden;
    if (typeof v.order === 'number' && Number.isFinite(v.order)) {
      override.order = Math.max(0, Math.min(999, Math.round(v.order)));
    }
    if (imageUrl) override.imageUrl = imageUrl;
    if (videoUrl) override.videoUrl = videoUrl;

    if (v.isCustom === true) {
      override.isCustom = true;
      override.targetType = v.targetType === 'external' ? 'external' : 'window';
      if (typeof v.windowKind === 'string' && VALID_WINDOW_KINDS.has(v.windowKind)) {
        override.windowKind = v.windowKind;
      }
      if (typeof v.refId === 'string') {
        const cleanRef = v.refId.trim().slice(0, 64);
        if (cleanRef && /^[a-zA-Z0-9_-]+$/.test(cleanRef)) {
          override.refId = cleanRef;
        }
      }
      if (override.targetType === 'external') {
        const safeHref = safeExternalHttpUrl(v.href, '');
        if (safeHref) override.href = safeHref;
      }
      if (typeof v.artwork === 'string' && VALID_ARTWORK_VARIANTS.has(v.artwork)) {
        override.artwork = v.artwork;
      }
      if (typeof v.shape === 'string' && VALID_ICON_SHAPES.has(v.shape)) {
        override.shape = v.shape as 'square' | 'wide' | 'portrait';
      }
      if (typeof v.posX === 'number' && Number.isFinite(v.posX)) {
        override.posX = Math.max(5, Math.min(95, Math.round(v.posX)));
      }
      if (typeof v.posY === 'number' && Number.isFinite(v.posY)) {
        override.posY = Math.max(7, Math.min(81, Math.round(v.posY)));
      }
      if (v.labelTone === 'light' || v.labelTone === 'dark') {
        override.labelTone = v.labelTone;
      }
    }

    if (Object.keys(override).length > 0) {
      result[safeKey] = override;
    }
  }

  return result;
}

export function normalizeIconSizes(raw: unknown): IconSizeSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      homeIconSize: DEFAULT_HOME_ICON_SIZE,
      dockIconSize: DEFAULT_DOCK_ICON_SIZE,
    };
  }
  const obj = raw as Record<string, unknown>;
  const rawHome = Number(obj.homeIconSize);
  const rawDock = Number(obj.dockIconSize);
  return {
    homeIconSize: Number.isFinite(rawHome)
      ? Math.max(HOME_ICON_SIZE_MIN, Math.min(HOME_ICON_SIZE_MAX, Math.round(rawHome)))
      : DEFAULT_HOME_ICON_SIZE,
    dockIconSize: Number.isFinite(rawDock)
      ? Math.max(DOCK_ICON_SIZE_MIN, Math.min(DOCK_ICON_SIZE_MAX, Math.round(rawDock)))
      : DEFAULT_DOCK_ICON_SIZE,
  };
}

export function normalizeCustomDockItems(raw: unknown): CustomDockItem[] {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set<string>(DEFAULT_DOCK_ORDER);
  const result: CustomDockItem[] = [];

  for (const entry of raw) {
    if (result.length >= 16) break;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const v = entry as Record<string, unknown>;
    const id = typeof v.id === 'string' ? v.id.trim().slice(0, 64) : '';
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id) || seenIds.has(id)) continue;

    const label = sanitizeText(v.label, 42);
    if (!label) continue;

    const group: CustomDockItem['group'] =
      v.group === 'stack' || v.group === 'social' ? v.group : 'apps';
    const targetType: CustomDockItem['targetType'] =
      v.targetType === 'external' ? 'external' : 'window';

    const imageUrl = safeAssetUrl(v.imageUrl, '') || undefined;
    const badgeText = sanitizeText(v.badgeText, 4);

    if (targetType === 'external') {
      const href = safeExternalHttpUrl(v.href, '');
      if (!href) continue;
      seenIds.add(id);
      result.push({
        id,
        label,
        group,
        targetType,
        href,
        imageUrl,
        badgeText,
        hideOnMobile: Boolean(v.hideOnMobile),
      });
    } else {
      const windowKind =
        typeof v.windowKind === 'string' && VALID_WINDOW_KINDS.has(v.windowKind)
          ? v.windowKind
          : 'projects-index';
      const refIdRaw = typeof v.refId === 'string' ? v.refId.trim().slice(0, 64) : '';
      const refId =
        refIdRaw && /^[a-zA-Z0-9_-]+$/.test(refIdRaw) ? refIdRaw : undefined;
      seenIds.add(id);
      result.push({
        id,
        label,
        group,
        targetType,
        windowKind,
        refId,
        imageUrl,
        badgeText,
        hideOnMobile: Boolean(v.hideOnMobile),
      });
    }
  }

  return result;
}

export function normalizeDockOverrides(
  raw: unknown,
  customItems: CustomDockItem[] = []
): Record<string, DockIconOverride> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const customMap = new Map(customItems.map((item) => [item.id, item]));
  const result: Record<string, DockIconOverride> = {};

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const safeKey = key.trim();
    const meta = DOCK_CATALOG_MAP.get(safeKey);
    const customItem = customMap.get(safeKey);
    if (!meta && !customItem) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;

    const v = value as Record<string, unknown>;
    const override: DockIconOverride = {};

    const label = sanitizeText(v.label, 42);
    const allowBadge = Boolean(meta?.defaultBadgeText || customItem);
    const badgeText = allowBadge ? sanitizeText(v.badgeText, 4) : undefined;
    const imageUrl = safeAssetUrl(v.imageUrl, '');
    const allowHref = Boolean(meta?.supportsHrefOverride || customItem?.targetType === 'external');
    const href = allowHref ? safeExternalHttpUrl(v.href, '') : '';

    if (label) override.label = label;
    if (badgeText) override.badgeText = badgeText;
    if (imageUrl) override.imageUrl = imageUrl;
    if (href) override.href = href;
    if (typeof v.hideOnMobile === 'boolean') override.hideOnMobile = v.hideOnMobile;

    if (Object.keys(override).length > 0) {
      result[safeKey] = override;
    }
  }

  return result;
}

export function normalizeDockConfig(raw: unknown): DockConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      hiddenIds: [],
      deletedIds: [],
      order: [...DEFAULT_DOCK_ORDER],
      overrides: {},
      customItems: [],
    };
  }
  const obj = raw as Record<string, unknown>;

  const customItems = normalizeCustomDockItems(obj.customItems);
  const validIdSet = new Set<string>([
    ...DEFAULT_DOCK_ORDER,
    ...customItems.map((item) => item.id),
  ]);

  const deletedIds: string[] = Array.isArray(obj.deletedIds)
    ? Array.from(
        new Set(
          obj.deletedIds
            .map((id) => (typeof id === 'string' ? id.trim() : ''))
            .filter((id) => VALID_DOCK_ID_SET.has(id))
        )
      )
    : [];
  const deletedSet = new Set<string>(deletedIds);

  const hiddenIds: string[] = Array.isArray(obj.hiddenIds)
    ? Array.from(
        new Set(
          obj.hiddenIds
            .map((id) => (typeof id === 'string' ? id.trim() : ''))
            .filter((id) => validIdSet.has(id) && !deletedSet.has(id))
        )
      )
    : [];

  const providedOrder: string[] = Array.isArray(obj.order)
    ? Array.from(
        new Set(
          obj.order
            .map((id) => (typeof id === 'string' ? id.trim() : ''))
            .filter((id) => validIdSet.has(id) && !deletedSet.has(id))
        )
      )
    : [];

  const mergedOrder = [...providedOrder];
  for (const id of DEFAULT_DOCK_ORDER) {
    if (!deletedSet.has(id) && !mergedOrder.includes(id)) mergedOrder.push(id);
  }
  for (const item of customItems) {
    if (!mergedOrder.includes(item.id)) mergedOrder.push(item.id);
  }

  const overrides = normalizeDockOverrides(obj.overrides, customItems);

  return {
    hiddenIds,
    deletedIds,
    order: mergedOrder,
    overrides,
    customItems,
  };
}

export function normalizeUiCopy(raw: unknown): SiteUiCopy {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  const uiCopy: SiteUiCopy = {};

  const aboutHeadline = sanitizeText(obj.aboutHeadline, 120);
  const projectsHeadline = sanitizeText(obj.projectsHeadline, 120);
  const projectsSupportingText = sanitizeText(obj.projectsSupportingText, 240);
  const toolkitHeadline = sanitizeText(obj.toolkitHeadline, 120);
  const experienceHeadline = sanitizeText(obj.experienceHeadline, 120);
  const communityHeadline = sanitizeText(obj.communityHeadline, 120);
  const credentialsHeadline = sanitizeText(obj.credentialsHeadline, 120);

  if (aboutHeadline) uiCopy.aboutHeadline = aboutHeadline;
  if (projectsHeadline) uiCopy.projectsHeadline = projectsHeadline;
  if (projectsSupportingText) uiCopy.projectsSupportingText = projectsSupportingText;
  if (toolkitHeadline) uiCopy.toolkitHeadline = toolkitHeadline;
  if (experienceHeadline) uiCopy.experienceHeadline = experienceHeadline;
  if (communityHeadline) uiCopy.communityHeadline = communityHeadline;
  if (credentialsHeadline) uiCopy.credentialsHeadline = credentialsHeadline;

  if (Array.isArray(obj.primaryFocus)) {
    const focus = obj.primaryFocus
      .map((item) => sanitizeText(item, 48))
      .filter((item): item is string => Boolean(item))
      .slice(0, 12);
    if (focus.length > 0) uiCopy.primaryFocus = focus;
  }

  if (obj.iconSizes && typeof obj.iconSizes === 'object' && !Array.isArray(obj.iconSizes)) {
    uiCopy.iconSizes = normalizeIconSizes(obj.iconSizes);
  }

  if (Array.isArray(obj.deletedDesktopIds)) {
    const deleted = Array.from(
      new Set(
        obj.deletedDesktopIds
          .map((id) => (typeof id === 'string' ? id.trim() : ''))
          .filter((id) => VALID_BUILTIN_DESKTOP_ID_SET.has(id))
      )
    );
    if (deleted.length > 0) uiCopy.deletedDesktopIds = deleted;
  }

  return uiCopy;
}

export function normalizeSiteSettings(raw: unknown): SiteSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...DEFAULT_SITE_SETTINGS,
      iconOverrides: {},
      dockConfig: {
        hiddenIds: [],
        deletedIds: [],
        order: [...DEFAULT_DOCK_ORDER],
        overrides: {},
        customItems: [],
      },
      uiCopy: {},
    };
  }

  const row = raw as Record<string, unknown>;
  const wallpaperUrl = safeAssetUrl(
    row.wallpaper_url ?? row.wallpaperUrl,
    DEFAULT_WALLPAPER_URL
  );
  const resumeUrlRaw = safeAssetUrl(row.resume_url ?? row.resumeUrl, '');
  const accentColor = sanitizeAccentColor(row.accent_color ?? row.accentColor);
  const iconOverrides = normalizeIconOverrides(row.icon_overrides ?? row.iconOverrides);
  const dockConfig = normalizeDockConfig(row.dock_config ?? row.dockConfig);
  const uiCopy = normalizeUiCopy(row.ui_copy ?? row.uiCopy);

  return {
    wallpaperUrl,
    resumeUrl: resumeUrlRaw || undefined,
    accentColor,
    iconOverrides,
    dockConfig,
    uiCopy,
  };
}

export function getOrderedVisibleDockIds(
  dockConfig?: DockConfig | null
): string[] {
  const normalized = normalizeDockConfig(dockConfig ?? null);
  const hiddenSet = new Set(normalized.hiddenIds);
  const deletedSet = new Set(normalized.deletedIds ?? []);
  return normalized.order.filter((id) => !hiddenSet.has(id) && !deletedSet.has(id));
}

export interface ResolvedDockItemMeta {
  id: string;
  label: string;
  badgeText?: string;
  imageUrl?: string;
  href?: string;
  hideOnMobile: boolean;
  hidden: boolean;
  deleted: boolean;
  isCustom: boolean;
  group: DockCatalogItem['group'];
  targetType?: 'window' | 'external';
  windowKind?: string;
  refId?: string;
  actionLabel: string;
  editorHref?: string;
  supportsHrefOverride: boolean;
  defaultBadgeText?: string;
}

function getWindowActionLabel(kind?: string): string {
  switch (kind) {
    case 'project':
      return 'Opens Specific Project Window';
    case 'projects-index':
      return 'Opens Projects Window';
    case 'about':
      return 'Opens About Me Window';
    case 'experience':
      return 'Opens Experience Window';
    case 'toolkit':
      return 'Opens Tech Stack Window';
    case 'credentials':
      return 'Opens Credentials Window';
    case 'community':
      return 'Opens Leadership / Hackathon Window';
    case 'education':
      return 'Opens Education Window';
    case 'languages':
      return 'Opens Languages Window';
    case 'contact':
      return 'Opens Get In Touch Window';
    default:
      return 'Opens Portfolio Window';
  }
}

export function resolveDockItemMeta(
  dockId: string,
  dockConfig?: DockConfig | null,
  fallbackHref?: string
): ResolvedDockItemMeta | null {
  const ov = dockConfig?.overrides?.[dockId];
  const hidden = Boolean(dockConfig?.hiddenIds?.includes(dockId));
  const deleted = Boolean(dockConfig?.deletedIds?.includes(dockId));

  const meta = DOCK_CATALOG_MAP.get(dockId);
  if (meta) {
    const label = sanitizeText(ov?.label, 42) ?? meta.label;
    const badgeText = meta.defaultBadgeText
      ? sanitizeText(ov?.badgeText, 4) ?? meta.defaultBadgeText
      : undefined;
    const imageUrl = safeAssetUrl(ov?.imageUrl, '') || undefined;
    const href = meta.supportsHrefOverride
      ? safeExternalHttpUrl(ov?.href, '') || safeExternalHttpUrl(fallbackHref, '') || undefined
      : undefined;
    const hideOnMobile =
      typeof ov?.hideOnMobile === 'boolean'
        ? ov.hideOnMobile
        : Boolean(meta.hideOnMobileDefault);

    return {
      id: meta.id,
      label,
      badgeText,
      imageUrl,
      href,
      hideOnMobile,
      hidden,
      deleted,
      isCustom: false,
      group: meta.group,
      actionLabel: meta.actionLabel,
      editorHref: meta.editorHref,
      supportsHrefOverride: Boolean(meta.supportsHrefOverride),
      defaultBadgeText: meta.defaultBadgeText,
    };
  }

  const custom = dockConfig?.customItems?.find((item) => item.id === dockId);
  if (!custom) return null;

  const isExternal = custom.targetType === 'external';
  const label = sanitizeText(ov?.label, 42) ?? custom.label;
  const fallbackBadge = custom.badgeText || label.slice(0, 2).toUpperCase();
  const badgeText = sanitizeText(ov?.badgeText, 4) ?? fallbackBadge;
  const imageUrl = safeAssetUrl(ov?.imageUrl ?? custom.imageUrl, '') || undefined;
  const href = isExternal
    ? safeExternalHttpUrl(ov?.href ?? custom.href, '') || undefined
    : undefined;
  const hideOnMobile =
    typeof ov?.hideOnMobile === 'boolean' ? ov.hideOnMobile : Boolean(custom.hideOnMobile);

  return {
    id: custom.id,
    label,
    badgeText,
    imageUrl,
    href,
    hideOnMobile,
    hidden,
    deleted: false,
    isCustom: true,
    group: custom.group,
    targetType: custom.targetType,
    windowKind: custom.windowKind,
    refId: custom.refId,
    actionLabel: isExternal
      ? `External Link (${href || custom.href || 'URL'})`
      : getWindowActionLabel(custom.windowKind),
    supportsHrefOverride: isExternal,
    defaultBadgeText: fallbackBadge,
  };
}
