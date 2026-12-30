'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { getClientPortfolioData } from '@/lib/data-client';
import { portfolioData as fallbackData } from '@/data/portfolioData';
import { createClient } from '@/lib/supabase/client';
import {
  buildAllDesktopItemsWithOverrides,
  buildDeletedBuiltinDesktopItems,
  type DesktopItem,
} from '@/lib/desktopLayout';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_DOCK_ICON_SIZE,
  DEFAULT_DOCK_ORDER,
  DEFAULT_HOME_ICON_SIZE,
  DEFAULT_WALLPAPER_URL,
  DOCK_ICON_SIZE_MAX,
  DOCK_ICON_SIZE_MIN,
  HOME_ICON_SIZE_MAX,
  HOME_ICON_SIZE_MIN,
  normalizeDockConfig,
  normalizeIconOverrides,
  normalizeIconSizes,
  normalizeSiteSettings,
  normalizeUiCopy,
  resolveDockItemMeta,
  safeAssetUrl,
  safeExternalHttpUrl,
} from '@/lib/siteSettings';
import type {
  CustomDockItem,
  DesktopIconOverride,
  DockConfig,
  DockIconOverride,
  PortfolioData,
  SiteSettings,
} from '@/types';
import { AppLink } from '@/components/NavigationContext';
import { DesktopIconArtwork } from '@/components/desktop/DesktopIconArtwork';
import {
  DockIconArtwork,
  getDockItemSurfaceClass,
} from '@/components/desktop/DockIconArtwork';
import { DockIconEditorSection } from '@/components/admin/DockIconEditorSection';
import { AddHomeIconModal } from '@/components/admin/AddHomeIconModal';
import { AddDockIconModal } from '@/components/admin/AddDockIconModal';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  LayoutGrid,
  Loader2,
  Mail,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

function getEditorHrefForDesktopItem(item: DesktopItem): { href: string; targetLabel: string } {
  switch (item.kind) {
    case 'project':
      return { href: '/admin/projects', targetLabel: 'Project Detail Window' };
    case 'experience':
      return { href: '/admin/experience', targetLabel: 'Experience Window' };
    case 'credentials':
      return { href: '/admin/certifications', targetLabel: 'Credentials & Recognition Window' };
    case 'community':
      return {
        href: '/admin/leadership',
        targetLabel: item.refId === 'hackathon' ? 'Hackathon Highlight Card' : 'Leadership Window',
      };
    case 'education':
      return { href: '/admin/education', targetLabel: 'Education Window' };
    case 'toolkit':
      return { href: '/admin/skills', targetLabel: 'Tech Stack Window' };
    case 'languages':
      return { href: '/admin/languages', targetLabel: 'Languages Window' };
    case 'about':
      return { href: '/admin/profile', targetLabel: 'About Me Window (ABOUT.TXT)' };
    case 'contact':
      return { href: '/admin/profile', targetLabel: 'Outlook Web Compose Redirect' };
    default:
      return { href: '/admin/dashboard', targetLabel: 'Window Content' };
  }
}

export default function AdminDesktopMapPage() {
  const [data, setData] = useState<PortfolioData>(fallbackData);
  const [settings, setSettings] = useState<SiteSettings>({
    wallpaperUrl: DEFAULT_WALLPAPER_URL,
    accentColor: DEFAULT_ACCENT_COLOR,
    iconOverrides: {},
    dockConfig: { hiddenIds: [], deletedIds: [], order: [...DEFAULT_DOCK_ORDER], overrides: {}, customItems: [] },
    uiCopy: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIconId, setUploadingIconId] = useState<string | null>(null);
  const [uploadingVideoId, setUploadingVideoId] = useState<string | null>(null);
  const [uploadingDockId, setUploadingDockId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [confirmResetDock, setConfirmResetDock] = useState(false);
  const [showAddIconModal, setShowAddIconModal] = useState(false);
  const [showAddDockModal, setShowAddDockModal] = useState(false);
  const [confirmDeleteIconId, setConfirmDeleteIconId] = useState<string | null>(null);
  const [confirmDeleteDockId, setConfirmDeleteDockId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      try {
        const res = await getClientPortfolioData();
        if (!active) return;
        setData(res);
        setSettings(normalizeSiteSettings(res.settings ?? null));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const mergedData: PortfolioData = useMemo(
    () => ({ ...data, settings }),
    [data, settings]
  );

  const desktopItems = useMemo(
    () => buildAllDesktopItemsWithOverrides(mergedData),
    [mergedData]
  );

  const deletedBuiltinDesktopItems = useMemo(
    () => buildDeletedBuiltinDesktopItems(mergedData),
    [mergedData]
  );

  const iconSizes = useMemo(
    () => normalizeIconSizes(settings.uiCopy.iconSizes),
    [settings.uiCopy.iconSizes]
  );

  const updateIconSizes = (patch: Partial<{ homeIconSize: number; dockIconSize: number }>) => {
    setSettings((prev) => {
      const current = normalizeIconSizes(prev.uiCopy.iconSizes);
      const next = normalizeIconSizes({ ...current, ...patch });
      return {
        ...prev,
        uiCopy: {
          ...prev.uiCopy,
          iconSizes: next,
        },
      };
    });
  };

  const resetIconSizesToDefault = () => {
    setSettings((prev) => ({
      ...prev,
      uiCopy: {
        ...prev.uiCopy,
        iconSizes: {
          homeIconSize: DEFAULT_HOME_ICON_SIZE,
          dockIconSize: DEFAULT_DOCK_ICON_SIZE,
        },
      },
    }));
    setSuccessMsg('Icon sizes reset to default (60px Home-Screen / 42px Dock). Click "Save Changes" to persist.');
  };

  const outlookTarget = useMemo(() => {
    const email = (data.contact.email || data.personal.email || '').trim();
    return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(email)}`;
  }, [data.contact.email, data.personal.email]);

  const updateOverride = (id: string, patch: Partial<DesktopIconOverride>) => {
    setSettings((prev) => {
      const existing = prev.iconOverrides[id] ?? {};
      const next: DesktopIconOverride = { ...existing, ...patch };
      if (next.imageUrl !== undefined && !next.imageUrl.trim()) delete next.imageUrl;
      if (next.videoUrl !== undefined && !next.videoUrl.trim()) delete next.videoUrl;
      if (next.label !== undefined && !next.label.trim()) delete next.label;
      if (next.subtitle !== undefined && !next.subtitle.trim()) delete next.subtitle;
      return {
        ...prev,
        iconOverrides: {
          ...prev.iconOverrides,
          [id]: next,
        },
      };
    });
  };

  const resetIconOverride = (id: string) => {
    setSettings((prev) => {
      const copy = { ...prev.iconOverrides };
      delete copy[id];
      return { ...prev, iconOverrides: copy };
    });
  };

  const handleAddCustomIcon = (id: string, override: DesktopIconOverride) => {
    setSettings((prev) => ({
      ...prev,
      iconOverrides: {
        ...prev.iconOverrides,
        [id]: override,
      },
    }));
    setShowAddIconModal(false);
    setSuccessMsg(`Added "${override.label}" to Home-Screen Icons. Click "Save Changes" to publish it on the desktop.`);
  };

  const handleDeleteHomeIcon = (id: string) => {
    const target = desktopItems.find((item) => item.id === id);
    if (!target) {
      setConfirmDeleteIconId(null);
      return;
    }
    setSettings((prev) => {
      const nextOverrides = { ...prev.iconOverrides };
      delete nextOverrides[id];

      if (target.isCustom) {
        return { ...prev, iconOverrides: nextOverrides };
      }

      const prevDeleted = prev.uiCopy.deletedDesktopIds ?? [];
      const nextDeleted = Array.from(new Set([...prevDeleted, id]));
      return {
        ...prev,
        iconOverrides: nextOverrides,
        uiCopy: {
          ...prev.uiCopy,
          deletedDesktopIds: nextDeleted,
        },
      };
    });
    setConfirmDeleteIconId(null);
    setSuccessMsg(
      target.isCustom
        ? `Deleted custom icon "${target.label}". Click "Save Changes" to persist.`
        : `Removed "${target.label}" from the desktop (underlying portfolio data is preserved). Click "Save Changes" to persist.`
    );
  };

  const handleRestoreBuiltinDesktopIcon = (id: string) => {
    const restored = deletedBuiltinDesktopItems.find((item) => item.id === id);
    setSettings((prev) => ({
      ...prev,
      uiCopy: {
        ...prev.uiCopy,
        deletedDesktopIds: (prev.uiCopy.deletedDesktopIds ?? []).filter((d) => d !== id),
      },
    }));
    setSuccessMsg(
      `Restored "${restored?.label ?? id}" to the desktop list. Click "Save Changes" to persist.`
    );
  };

  const reorderIcon = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= desktopItems.length) return;
    const ids = desktopItems.map((i) => i.id);
    [ids[index], ids[nextIdx]] = [ids[nextIdx], ids[index]];
    setSettings((prev) => {
      const nextOverrides = { ...prev.iconOverrides };
      ids.forEach((id, order) => {
        nextOverrides[id] = { ...(nextOverrides[id] ?? {}), order };
      });
      return { ...prev, iconOverrides: nextOverrides };
    });
  };

  const handleUploadIconImage = async (iconId: string, file: File) => {
    setUploadingIconId(iconId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'icons');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Icon upload failed.');
      updateOverride(iconId, { imageUrl: body.url });
      setSuccessMsg('Custom icon thumbnail uploaded. Click "Save Icon Changes" to publish.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Icon upload failed.');
    } finally {
      setUploadingIconId(null);
    }
  };

  const handleUploadIconVideo = async (iconId: string, file: File) => {
    setUploadingVideoId(iconId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'videos');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Video upload failed.');
      updateOverride(iconId, { videoUrl: body.url });
      setSuccessMsg('Window video uploaded (holds paused until Play is clicked). Click "Save Changes" to publish.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Video upload failed.');
    } finally {
      setUploadingVideoId(null);
    }
  };

  const updateDockOverride = (dockId: string, patch: Partial<DockIconOverride>) => {
    setSettings((prev) => {
      const existingOverrides = prev.dockConfig.overrides ?? {};
      const existing = existingOverrides[dockId] ?? {};
      const next: DockIconOverride = { ...existing, ...patch };
      if (next.label !== undefined && !next.label.trim()) delete next.label;
      if (next.badgeText !== undefined && !next.badgeText.trim()) delete next.badgeText;
      if (next.imageUrl !== undefined && !next.imageUrl.trim()) delete next.imageUrl;
      if (next.href !== undefined && !next.href.trim()) delete next.href;
      const nextOverrides = { ...existingOverrides };
      if (Object.keys(next).length > 0) {
        nextOverrides[dockId] = next;
      } else {
        delete nextOverrides[dockId];
      }
      return {
        ...prev,
        dockConfig: {
          ...prev.dockConfig,
          overrides: nextOverrides,
        },
      };
    });
  };

  const toggleDockHidden = (dockId: string) => {
    setSettings((prev) => {
      const set = new Set(prev.dockConfig.hiddenIds);
      if (set.has(dockId)) set.delete(dockId);
      else set.add(dockId);
      return {
        ...prev,
        dockConfig: { ...prev.dockConfig, hiddenIds: Array.from(set) },
      };
    });
  };

  const reorderDockIcon = (dockId: string, delta: -1 | 1) => {
    setSettings((prev) => {
      const targetMeta = resolveDockItemMeta(dockId, prev.dockConfig);
      if (!targetMeta) return prev;
      const order = [...prev.dockConfig.order];
      const groupIndices = order
        .map((id, idx) => ({ id, idx, group: resolveDockItemMeta(id, prev.dockConfig)?.group }))
        .filter((entry) => entry.group === targetMeta.group)
        .map((entry) => entry.idx);

      const posInGroup = groupIndices.findIndex((idx) => order[idx] === dockId);
      const nextPos = posInGroup + delta;
      if (posInGroup === -1 || nextPos < 0 || nextPos >= groupIndices.length) return prev;

      const idxA = groupIndices[posInGroup];
      const idxB = groupIndices[nextPos];
      [order[idxA], order[idxB]] = [order[idxB], order[idxA]];
      return {
        ...prev,
        dockConfig: { ...prev.dockConfig, order },
      };
    });
  };

  const resetSingleDockIcon = (dockId: string) => {
    setSettings((prev) => {
      const nextOverrides = { ...(prev.dockConfig.overrides ?? {}) };
      delete nextOverrides[dockId];
      return {
        ...prev,
        dockConfig: {
          ...prev.dockConfig,
          hiddenIds: prev.dockConfig.hiddenIds.filter((id) => id !== dockId),
          overrides: nextOverrides,
        },
      };
    });
  };

  const handleAddDockIcon = (item: CustomDockItem, insertPositionInGroup: number) => {
    setSettings((prev) => {
      const nextCustomItems = [...(prev.dockConfig.customItems ?? []), item];
      const nextOrder = [...prev.dockConfig.order];
      const tempConfig: DockConfig = {
        ...prev.dockConfig,
        customItems: nextCustomItems,
      };
      const groupIndices = nextOrder
        .map((id, idx) => ({ id, idx, group: resolveDockItemMeta(id, tempConfig)?.group }))
        .filter((entry) => entry.group === item.group)
        .map((entry) => entry.idx);

      if (groupIndices.length === 0) {
        nextOrder.push(item.id);
      } else if (insertPositionInGroup <= 0) {
        nextOrder.splice(groupIndices[0], 0, item.id);
      } else if (insertPositionInGroup >= groupIndices.length) {
        nextOrder.splice(groupIndices[groupIndices.length - 1] + 1, 0, item.id);
      } else {
        nextOrder.splice(groupIndices[insertPositionInGroup], 0, item.id);
      }

      return {
        ...prev,
        dockConfig: {
          ...prev.dockConfig,
          customItems: nextCustomItems,
          order: nextOrder,
        },
      };
    });
    setShowAddDockModal(false);
    setSuccessMsg(`Added "${item.label}" to the Dock. Click "Save Changes" to persist.`);
  };

  const handleDeleteDockIcon = (dockId: string) => {
    const meta = resolveDockItemMeta(dockId, settings.dockConfig);
    setSettings((prev) => {
      const nextOverrides = { ...(prev.dockConfig.overrides ?? {}) };
      delete nextOverrides[dockId];
      const isCustom = Boolean(prev.dockConfig.customItems?.some((c) => c.id === dockId));

      if (isCustom) {
        return {
          ...prev,
          dockConfig: {
            ...prev.dockConfig,
            customItems: (prev.dockConfig.customItems ?? []).filter((c) => c.id !== dockId),
            order: prev.dockConfig.order.filter((id) => id !== dockId),
            hiddenIds: prev.dockConfig.hiddenIds.filter((id) => id !== dockId),
            overrides: nextOverrides,
          },
        };
      }

      const nextDeleted = Array.from(new Set([...(prev.dockConfig.deletedIds ?? []), dockId]));
      return {
        ...prev,
        dockConfig: {
          ...prev.dockConfig,
          deletedIds: nextDeleted,
          order: prev.dockConfig.order.filter((id) => id !== dockId),
          hiddenIds: prev.dockConfig.hiddenIds.filter((id) => id !== dockId),
          overrides: nextOverrides,
        },
      };
    });
    setConfirmDeleteDockId(null);
    setSuccessMsg(
      meta?.isCustom
        ? `Deleted custom Dock icon "${meta.label}". Click "Save Changes" to persist.`
        : `Removed "${meta?.label ?? dockId}" from the Dock (underlying window & content preserved). Click "Save Changes" to persist.`
    );
  };

  const handleRestoreDeletedDockIcon = (dockId: string) => {
    const meta = resolveDockItemMeta(dockId, settings.dockConfig);
    setSettings((prev) => {
      const nextDeleted = (prev.dockConfig.deletedIds ?? []).filter((id) => id !== dockId);
      const nextOrder = prev.dockConfig.order.includes(dockId)
        ? prev.dockConfig.order
        : [...prev.dockConfig.order, dockId];
      return {
        ...prev,
        dockConfig: {
          ...prev.dockConfig,
          deletedIds: nextDeleted,
          order: nextOrder,
        },
      };
    });
    setSuccessMsg(`Restored "${meta?.label ?? dockId}" to the Dock. Click "Save Changes" to persist.`);
  };

  const handleUploadDockImage = async (dockId: string, file: File) => {
    setUploadingDockId(dockId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'icons');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Dock icon upload failed.');
      updateDockOverride(dockId, { imageUrl: body.url });
      setSuccessMsg('Custom dock icon uploaded. Click "Save Changes" to publish.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Dock icon upload failed.');
    } finally {
      setUploadingDockId(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Supabase is not configured.');

      for (const [id, ov] of Object.entries(settings.iconOverrides)) {
        if (ov.imageUrl?.trim() && !safeAssetUrl(ov.imageUrl, '')) {
          throw new Error(`Invalid image URL for icon "${id}". Use /assets/... or https://...`);
        }
        if (ov.videoUrl?.trim() && !safeAssetUrl(ov.videoUrl, '')) {
          throw new Error(`Invalid video URL for icon "${id}". Use /assets/... or https://...`);
        }
        if (ov.isCustom && ov.targetType === 'external' && !safeExternalHttpUrl(ov.href, '')) {
          throw new Error(`Invalid external URL for custom icon "${ov.label || id}". Use http:// or https://...`);
        }
      }
      const sanitizedOverrides: Record<string, DesktopIconOverride> = normalizeIconOverrides(
        settings.iconOverrides
      );

      // Validate explicit Dock image/href overrides before normalizing
      for (const [dockId, ov] of Object.entries(settings.dockConfig.overrides ?? {})) {
        if (ov.imageUrl?.trim() && !safeAssetUrl(ov.imageUrl, '')) {
          throw new Error(`Invalid image URL for dock icon "${dockId}". Use /assets/... or https://...`);
        }
        if (ov.href?.trim() && !safeExternalHttpUrl(ov.href, '')) {
          throw new Error(`Invalid link URL for dock icon "${dockId}". Use http:// or https://...`);
        }
      }
      const sanitizedDockConfig: DockConfig = normalizeDockConfig(settings.dockConfig);
      const sanitizedUiCopy = normalizeUiCopy(settings.uiCopy);

      const payload = {
        id: 'default',
        wallpaper_url: safeAssetUrl(settings.wallpaperUrl, DEFAULT_WALLPAPER_URL),
        resume_url: settings.resumeUrl ? safeAssetUrl(settings.resumeUrl, '') || null : null,
        accent_color: settings.accentColor,
        icon_overrides: sanitizedOverrides,
        dock_config: sanitizedDockConfig,
        ui_copy: sanitizedUiCopy,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('site_settings').upsert(payload, { onConflict: 'id' });
      if (error) {
        if (error.message?.toLowerCase().includes('site_settings')) {
          throw new Error(
            'Table "site_settings" does not exist yet. Run supabase/migrations/20261229_site_settings_and_storage.sql in Supabase SQL Editor first.'
          );
        }
        throw error;
      }

      setSettings((prev) => ({
        ...prev,
        iconOverrides: sanitizedOverrides,
        dockConfig: sanitizedDockConfig,
        uiCopy: sanitizedUiCopy,
      }));
      setSuccessMsg('Icon sizes, Home-Screen icons, and Dock configuration saved successfully!');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save desktop & dock icon settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            <Monitor className="w-3.5 h-3.5" />
            <span>[ DESKTOP EDITOR // ICONS &amp; LAYOUT ]</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Desktop Icons &amp; Dock Control
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            Rename desktop labels, replace icon thumbnails, reorder, or toggle visibility. Drag positions remain resettable via Tidy Desktop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <a
            href="#dock-icons"
            className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono hover:border-[#111111] dark:hover:border-[#F5F5F2]"
          >
            <span>Jump to Dock Icons</span>
          </a>
          <AppLink
            href="/admin/appearance"
            className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono hover:border-[#111111] dark:hover:border-[#F5F5F2]"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Wallpaper &amp; Theme</span>
          </AppLink>
          <button
            type="button"
            onClick={() => setConfirmResetAll(true)}
            className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Desktop</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
          Loading live desktop mapping...
        </div>
      ) : (
        <>
          {/* Icon Size Management */}
          <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Icon Size Management</span>
                </h2>
                <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-0.5">
                  Independently adjust Home-Screen and Dock icon sizes with live preview. Mobile viewports clamp maximum sizes automatically to prevent overlap.
                </p>
              </div>
              <button
                type="button"
                onClick={resetIconSizesToDefault}
                className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] px-3 py-1.5 text-[11px] font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sizes to Default</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <label
                      htmlFor="home-icon-size-slider"
                      className="uppercase tracking-wider text-[#111111] dark:text-[#F5F5F2] font-semibold"
                    >
                      Home-Screen Icon Size
                    </label>
                    <span className="px-2 py-0.5 border border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] font-bold">
                      {iconSizes.homeIconSize}px
                      {iconSizes.homeIconSize === DEFAULT_HOME_ICON_SIZE ? ' (default)' : ''}
                    </span>
                  </div>
                  <input
                    id="home-icon-size-slider"
                    type="range"
                    min={HOME_ICON_SIZE_MIN}
                    max={HOME_ICON_SIZE_MAX}
                    step={2}
                    value={iconSizes.homeIconSize}
                    onChange={(e) =>
                      updateIconSizes({ homeIconSize: Number(e.target.value) })
                    }
                    className="w-full accent-[#111111] dark:accent-[#F5F5F2] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#666666] dark:text-[#888888]">
                    <span>{HOME_ICON_SIZE_MIN}px</span>
                    <span>Default {DEFAULT_HOME_ICON_SIZE}px</span>
                    <span>{HOME_ICON_SIZE_MAX}px</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <label
                      htmlFor="dock-icon-size-slider"
                      className="uppercase tracking-wider text-[#111111] dark:text-[#F5F5F2] font-semibold"
                    >
                      Dock App Icon Size
                    </label>
                    <span className="px-2 py-0.5 border border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] font-bold">
                      {iconSizes.dockIconSize}px
                      {iconSizes.dockIconSize === DEFAULT_DOCK_ICON_SIZE ? ' (default)' : ''}
                    </span>
                  </div>
                  <input
                    id="dock-icon-size-slider"
                    type="range"
                    min={DOCK_ICON_SIZE_MIN}
                    max={DOCK_ICON_SIZE_MAX}
                    step={2}
                    value={iconSizes.dockIconSize}
                    onChange={(e) =>
                      updateIconSizes({ dockIconSize: Number(e.target.value) })
                    }
                    className="w-full accent-[#111111] dark:accent-[#F5F5F2] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#666666] dark:text-[#888888]">
                    <span>{DOCK_ICON_SIZE_MIN}px</span>
                    <span>Default {DEFAULT_DOCK_ICON_SIZE}px</span>
                    <span>{DOCK_ICON_SIZE_MAX}px</span>
                  </div>
                </div>
              </div>

              {/* Live Side-by-Side Size Preview */}
              <div className="border border-[#EDEDEA] dark:border-[#2C2C2C] bg-[#FAFAF8] dark:bg-[#121212] p-5 flex flex-wrap items-end justify-around gap-6 min-h-[150px]">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center justify-center min-h-[96px]">
                    <DesktopIconArtwork
                      variant="career-advisor"
                      shape="square"
                      scale={iconSizes.homeIconSize / DEFAULT_HOME_ICON_SIZE}
                    />
                  </div>
                  <span className="text-[10px] font-mono uppercase text-[#666666] dark:text-[#888888]">
                    Home Icon ({iconSizes.homeIconSize}px)
                  </span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center justify-center min-h-[96px]">
                    <div className="px-3 py-2 rounded-[16px] bg-white/80 dark:bg-white/15 border border-black/10 dark:border-white/15 flex items-center gap-2 shadow-sm">
                      {(['app-projects', 'app-about', 'social-github'] as const).map((sampleId) => (
                        <div
                          key={sampleId}
                          style={{
                            width: `${iconSizes.dockIconSize}px`,
                            height: `${iconSizes.dockIconSize}px`,
                          }}
                          className={`rounded-[10px] overflow-hidden flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.34)] transition-all ${getDockItemSurfaceClass(sampleId, false)}`}
                        >
                          <DockIconArtwork dockId={sampleId} alt={sampleId} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-[#666666] dark:text-[#888888]">
                    Dock ({iconSizes.dockIconSize}px)
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" />
                <span>Home-Screen Icons ({desktopItems.length})</span>
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddIconModal(true)}
                  className="inline-flex items-center gap-1.5 border border-[#111111] dark:border-[#F5F5F2] px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white dark:hover:bg-[#F5F5F2] dark:hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Home-Screen Icon</span>
                </button>
                <AppLink href="/" className="inline-flex items-center gap-1 text-[11px] font-mono underline">
                  <span>Preview Live Desktop</span>
                  <ExternalLink className="w-3 h-3" />
                </AppLink>
              </div>
            </div>

            <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
              {desktopItems.map((item, idx) => {
                const { href, targetLabel } = getEditorHrefForDesktopItem(item);
                const ov = settings.iconOverrides[item.id] ?? {};
                const hasOverride = Object.keys(ov).length > 0;
                const isOutlook = item.kind === 'contact';

                return (
                  <div
                    key={item.id}
                    className={`p-4 sm:p-5 flex flex-col gap-4 ${
                      item.hidden ? 'bg-zinc-50 dark:bg-zinc-900/40 opacity-75' : ''
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Thumbnail preview */}
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[10px] font-mono text-[#888888] w-5 text-right">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="w-20 h-16 flex items-center justify-center border border-[#EDEDEA] dark:border-[#2C2C2C] bg-[#FAFAF8] dark:bg-[#121212] p-1 overflow-hidden">
                          {ov.imageUrl && safeAssetUrl(ov.imageUrl, '') ? (
                            <img
                              src={safeAssetUrl(ov.imageUrl, '')}
                              alt={item.label}
                              className="w-full h-full object-cover rounded-[2px]"
                            />
                          ) : (
                            <div className="scale-[0.65] origin-center pointer-events-none">
                              <DesktopIconArtwork variant={item.artwork} shape={item.shape} />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Editable metadata */}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
                        <div>
                          <label className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1">
                            Label
                          </label>
                          <input
                            type="text"
                            maxLength={42}
                            value={ov.label ?? item.label}
                            onChange={(e) => updateOverride(item.id, { label: e.target.value })}
                            className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1">
                            Subtitle
                          </label>
                          <input
                            type="text"
                            maxLength={48}
                            value={ov.subtitle ?? item.subtitle ?? ''}
                            onChange={(e) => updateOverride(item.id, { subtitle: e.target.value })}
                            className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                          />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-1">
                          <label className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1">
                            Custom Icon Image URL
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="Built-in artwork"
                              value={ov.imageUrl ?? ''}
                              onChange={(e) => updateOverride(item.id, { imageUrl: e.target.value })}
                              className="flex-1 min-w-0 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                            />
                            <label
                              className="inline-flex items-center justify-center px-2.5 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer shrink-0"
                              title="Upload custom icon image"
                            >
                              {uploadingIconId === item.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                className="hidden"
                                disabled={uploadingIconId !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleUploadIconImage(item.id, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => reorderIcon(idx, -1)}
                          className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
                          aria-label={`Move ${item.label} up`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === desktopItems.length - 1}
                          onClick={() => reorderIcon(idx, 1)}
                          className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
                          aria-label={`Move ${item.label} down`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOverride(item.id, { hidden: !item.hidden })}
                          className={`p-1.5 border cursor-pointer ${
                            item.hidden
                              ? 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                              : 'border-[#D8D8D5] dark:border-[#333333] text-emerald-700 dark:text-emerald-400'
                          }`}
                          title={item.hidden ? 'Show Icon' : 'Hide Icon'}
                        >
                          {item.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteIconId(item.id)}
                          className="p-1.5 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          title={
                            item.isCustom
                              ? 'Delete custom icon'
                              : 'Remove built-in icon from desktop (can be restored)'
                          }
                          aria-label={`Delete icon ${item.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {!item.isCustom && hasOverride && (
                          <button
                            type="button"
                            onClick={() => resetIconOverride(item.id)}
                            className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] text-[#666666] hover:text-[#111111] dark:hover:text-[#F5F5F2] cursor-pointer"
                            title="Reset icon to default"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {!item.isCustom && (
                          <AppLink
                            href={href}
                            className="inline-flex items-center gap-1 text-[11px] font-mono border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 hover:border-[#111111] dark:hover:border-[#F5F5F2]"
                          >
                            <span>Source</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </AppLink>
                        )}
                      </div>
                    </div>

                    {/* Window Video Upload (for icons that open in-app windows) */}
                    {!item.externalUrl && !isOutlook && (
                      <div className="pl-0 lg:pl-[92px] pt-2 border-t border-[#EDEDEA] dark:border-[#262626] flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="flex-1 min-w-0 space-y-1">
                          <label className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888]">
                            <Film className="w-3 h-3" />
                            <span>Window Video URL (optional · holds paused until clicked)</span>
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="No video attached (paste MP4/WebM URL or upload)"
                              value={ov.videoUrl ?? ''}
                              onChange={(e) => updateOverride(item.id, { videoUrl: e.target.value })}
                              aria-label={`Window video URL for ${item.label}`}
                              className="flex-1 min-w-0 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                            />
                            <label
                              className="inline-flex items-center gap-1.5 px-2.5 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#F5F5F2] dark:hover:bg-[#222222] text-[10px] font-mono uppercase cursor-pointer shrink-0 whitespace-nowrap"
                              title="Upload MP4, WebM, MOV, or OGV video"
                            >
                              {uploadingVideoId === item.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>{uploadingVideoId === item.id ? 'Uploading…' : 'Upload Video'}</span>
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime,video/ogg"
                                className="hidden"
                                disabled={uploadingVideoId !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleUploadIconVideo(item.id, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {ov.videoUrl?.trim() && (
                              <button
                                type="button"
                                onClick={() => updateOverride(item.id, { videoUrl: '' })}
                                className="inline-flex items-center justify-center px-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                                title="Remove window video"
                                aria-label={`Remove window video for ${item.label}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {ov.videoUrl && safeAssetUrl(ov.videoUrl, '') && (
                          <div className="w-36 aspect-video rounded-[4px] overflow-hidden border border-[#D8D8D5] dark:border-[#333333] bg-[#111111] shrink-0">
                            <video
                              src={safeAssetUrl(ov.videoUrl, '')}
                              controls
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-contain bg-[#111111] block"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pl-0 lg:pl-8 flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#666666] dark:text-[#888888]">
                      {item.isCustom && (
                        <span className="inline-flex items-center px-1.5 py-0.5 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 uppercase font-bold">
                          Custom
                        </span>
                      )}
                      {item.videoUrl && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 uppercase font-bold">
                          <Film className="w-2.5 h-2.5" />
                          <span>Video Attached</span>
                        </span>
                      )}
                      <span>{item.externalUrl ? `External: ${item.externalUrl}` : targetLabel}</span>
                      <span>·</span>
                      <span>Default ({item.defaultPosition.x}%, {item.defaultPosition.y}%)</span>
                      <span>·</span>
                      <span className="uppercase">{item.shape}</span>
                      {isOutlook && !item.isCustom && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          <Mail className="w-2.5 h-2.5" />
                          <span>Outlook Web</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Restore Deleted Built-In Home-Screen Icons */}
            {deletedBuiltinDesktopItems.length > 0 && (
              <div className="border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-900 dark:text-amber-200">
                  Deleted Built-In Home-Screen Icons ({deletedBuiltinDesktopItems.length})
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300">
                  These desktop shortcuts were removed from the Home-Screen only. Underlying projects, credentials, and portfolio records were not deleted and can be restored anytime.
                </p>
                <div className="flex flex-wrap gap-2">
                  {deletedBuiltinDesktopItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleRestoreBuiltinDesktopIcon(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono border border-amber-400 dark:border-amber-700 bg-white dark:bg-[#181818] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111] dark:hover:border-[#F5F5F2] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore {item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          <DockIconEditorSection
            dockConfig={settings.dockConfig}
            dockIconSize={iconSizes.dockIconSize}
            githubUrl={data.personal.github}
            linkedinUrl={data.personal.linkedin}
            saving={saving}
            uploadingDockId={uploadingDockId}
            onUpdateOverride={updateDockOverride}
            onToggleHidden={toggleDockHidden}
            onReorder={reorderDockIcon}
            onResetSingle={resetSingleDockIcon}
            onRequestAdd={() => setShowAddDockModal(true)}
            onRequestDelete={(dockId) => setConfirmDeleteDockId(dockId)}
            onRestoreDeleted={handleRestoreDeletedDockIcon}
            onRequestResetAll={() => setConfirmResetDock(true)}
            onUploadImage={handleUploadDockImage}
            onSaveAll={handleSave}
          />

          {/* Direct Action Links Summary */}
          <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-5 space-y-2 text-xs">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
              EMAIL ME Desktop Icon Redirect Target
            </div>
            <div className="font-mono text-[#111111] dark:text-[#F5F5F2] break-all">
              {outlookTarget}
            </div>
            <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8]">
              Update the destination address in{' '}
              <AppLink href="/admin/profile" className="underline font-medium text-[#111111] dark:text-[#F5F5F2]">
                Profile &amp; Contact
              </AppLink>
              . Both the Outlook Web icon redirect and the in-app Mail Me dock window sync automatically.
            </p>
          </section>
        </>
      )}

      {/* Confirm reset all icon overrides dialog */}
      {confirmResetAll && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
            <h4 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
              Reset All Home-Screen Icon Customizations?
            </h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8] leading-relaxed">
              This clears custom icon labels, thumbnails, order, and hidden flags back to defaults. Click &quot;Save Changes&quot; afterwards to persist.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetAll(false)}
                className="px-3 py-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettings((prev) => ({ ...prev, iconOverrides: {} }));
                  setConfirmResetAll(false);
                  setSuccessMsg('Cleared Home-Screen icon overrides locally. Click "Save Changes" to publish.');
                }}
                className="px-3 py-1.5 text-xs font-mono bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111] font-bold cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm reset all dock icon overrides dialog */}
      {confirmResetDock && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
            <h4 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
              Reset All Dock App Icons?
            </h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8] leading-relaxed">
              This restores default Dock icon artwork, labels, order, mobile visibility, links, and hidden flags. Click &quot;Save Changes&quot; afterwards to persist.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetDock(false)}
                className="px-3 py-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettings((prev) => ({
                    ...prev,
                    dockConfig: {
                      hiddenIds: [],
                      deletedIds: [],
                      order: [...DEFAULT_DOCK_ORDER],
                      overrides: {},
                      customItems: [],
                    },
                  }));
                  setConfirmResetDock(false);
                  setSuccessMsg('Cleared Dock icon overrides locally. Click "Save Changes" to publish.');
                }}
                className="px-3 py-1.5 text-xs font-mono bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111] font-bold cursor-pointer"
              >
                Reset Dock
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add new custom Home-Screen icon modal */}
      {showAddIconModal && (
        <AddHomeIconModal
          existingItems={desktopItems}
          projects={data.projects.items}
          onClose={() => setShowAddIconModal(false)}
          onAdd={handleAddCustomIcon}
        />
      )}

      {/* Add new custom Dock icon modal */}
      {showAddDockModal && (
        <AddDockIconModal
          dockConfig={settings.dockConfig}
          projects={data.projects.items}
          dockIconSize={iconSizes.dockIconSize}
          onClose={() => setShowAddDockModal(false)}
          onAdd={handleAddDockIcon}
        />
      )}

      {/* Confirm delete Home-Screen icon dialog (custom or built-in) */}
      {confirmDeleteIconId && (() => {
        const target = desktopItems.find((item) => item.id === confirmDeleteIconId);
        return (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
            <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
              <h4 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
                {target?.isCustom ? 'Delete Custom Home-Screen Icon?' : 'Remove Built-In Icon from Desktop?'}
              </h4>
              <p className="text-xs text-[#666666] dark:text-[#A8A8A8] leading-relaxed">
                {target?.isCustom
                  ? `This permanently removes "${target.label}" from your desktop configuration.`
                  : `This removes "${target?.label ?? confirmDeleteIconId}" from the desktop (separate from Hide/Show). Underlying portfolio records, projects, and uploaded assets will NOT be deleted, and you can restore it anytime.`}
                {' '}Click &quot;Save Changes&quot; afterwards to persist.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteIconId(null)}
                  className="px-3 py-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteHomeIcon(confirmDeleteIconId)}
                  className="px-3 py-1.5 text-xs font-mono bg-rose-600 text-white font-bold cursor-pointer"
                >
                  {target?.isCustom ? 'Delete' : 'Remove Icon'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Confirm delete Dock icon dialog (custom or built-in) */}
      {confirmDeleteDockId && (() => {
        const meta = resolveDockItemMeta(confirmDeleteDockId, settings.dockConfig);
        return (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
            <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
              <h4 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
                {meta?.isCustom ? 'Delete Custom Dock Icon?' : 'Remove Built-In Dock Icon?'}
              </h4>
              <p className="text-xs text-[#666666] dark:text-[#A8A8A8] leading-relaxed">
                {meta?.isCustom
                  ? `This removes "${meta.label}" from the Dock.`
                  : `This removes "${meta?.label ?? confirmDeleteDockId}" from the Dock only. Its underlying portfolio window, project data, and desktop shortcut will NOT be deleted, and you can restore it anytime.`}
                {' '}Click &quot;Save Changes&quot; afterwards to persist.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteDockId(null)}
                  className="px-3 py-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteDockIcon(confirmDeleteDockId)}
                  className="px-3 py-1.5 text-xs font-mono bg-rose-600 text-white font-bold cursor-pointer"
                >
                  {meta?.isCustom ? 'Delete' : 'Remove from Dock'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
