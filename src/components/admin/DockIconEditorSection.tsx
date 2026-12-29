'use client';

import React from 'react';
import {
  DEFAULT_DOCK_ICON_SIZE,
  DEFAULT_DOCK_ORDER,
  resolveDockItemMeta,
  safeAssetUrl,
} from '@/lib/siteSettings';
import type { DockConfig, DockIconOverride } from '@/types';
import { AppLink } from '@/components/NavigationContext';
import {
  DockIconArtwork,
  getDockItemSurfaceClass,
} from '@/components/desktop/DockIconArtwork';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  PanelBottom,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';

interface DockIconEditorSectionProps {
  dockConfig: DockConfig;
  dockIconSize?: number;
  githubUrl: string;
  linkedinUrl: string;
  saving: boolean;
  uploadingDockId: string | null;
  onUpdateOverride: (dockId: string, patch: Partial<DockIconOverride>) => void;
  onToggleHidden: (dockId: string) => void;
  onReorder: (dockId: string, delta: -1 | 1) => void;
  onResetSingle: (dockId: string) => void;
  onRequestAdd: () => void;
  onRequestDelete: (dockId: string) => void;
  onRestoreDeleted: (dockId: string) => void;
  onRequestResetAll: () => void;
  onUploadImage: (dockId: string, file: File) => void;
  onSaveAll: () => void;
}

const GROUP_BADGE_LABELS: Record<string, string> = {
  stack: 'Stack',
  apps: 'Apps',
  social: 'Social',
  utility: 'Utility',
};

export const DockIconEditorSection: React.FC<DockIconEditorSectionProps> = ({
  dockConfig,
  dockIconSize = DEFAULT_DOCK_ICON_SIZE,
  githubUrl,
  linkedinUrl,
  saving,
  uploadingDockId,
  onUpdateOverride,
  onToggleHidden,
  onReorder,
  onResetSingle,
  onRequestAdd,
  onRequestDelete,
  onRestoreDeleted,
  onRequestResetAll,
  onUploadImage,
  onSaveAll,
}) => {
  const deletedIds = dockConfig.deletedIds ?? [];
  const deletedSet = new Set(deletedIds);
  const orderedIds = (dockConfig.order.length > 0 ? dockConfig.order : DEFAULT_DOCK_ORDER).filter(
    (id) => !deletedSet.has(id)
  );
  const clampedPreviewSize = Math.max(32, Math.min(64, Math.round(dockIconSize)));

  return (
    <section id="dock-icons" className="space-y-3 scroll-mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#111111] dark:text-[#F5F5F2] flex items-center gap-2">
            <PanelBottom className="w-4 h-4" />
            <span>Dock App Icons ({orderedIds.length})</span>
          </h2>
          <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-0.5">
            Add custom Dock shortcuts, rename tooltips, upload icons, reorder within groups, hide/show, or remove Dock entries without deleting underlying portfolio content.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRequestAdd}
            className="inline-flex items-center gap-1.5 border border-[#111111] dark:border-[#F5F5F2] px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white dark:hover:bg-[#F5F5F2] dark:hover:text-[#111111] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Dock Icon</span>
          </button>
          <button
            type="button"
            onClick={onRequestResetAll}
            className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] px-3 py-1.5 text-[11px] font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Dock</span>
          </button>
          <button
            type="button"
            onClick={onSaveAll}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
          <AppLink href="/" className="inline-flex items-center gap-1 text-[11px] font-mono underline">
            <span>Preview Live</span>
            <ExternalLink className="w-3 h-3" />
          </AppLink>
        </div>
      </div>

      <div className="space-y-4">
        {(['stack', 'apps', 'social', 'utility'] as const).map((groupKey) => {
          const groupIds = orderedIds.filter(
            (id) => resolveDockItemMeta(id, dockConfig)?.group === groupKey
          );
          if (groupIds.length === 0) return null;

          return (
            <div key={groupKey} className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8] px-0.5">
                {GROUP_BADGE_LABELS[groupKey]} Group ({groupIds.length})
              </div>
              <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
                {groupIds.map((dockId, idx) => {
                  const fallbackHref =
                    dockId === 'social-github'
                      ? githubUrl
                      : dockId === 'social-linkedin'
                      ? linkedinUrl
                      : undefined;
                  const meta = resolveDockItemMeta(dockId, dockConfig, fallbackHref);
                  if (!meta) return null;

                  const ov = dockConfig.overrides?.[dockId] ?? {};
                  const hasOverride =
                    Object.keys(ov).length > 0 || dockConfig.hiddenIds.includes(dockId);
                  const customImageSafe = safeAssetUrl(ov.imageUrl ?? meta.imageUrl, '');
                  const surfaceClass = getDockItemSurfaceClass(dockId, Boolean(customImageSafe));

          return (
            <div
              key={dockId}
              className={`p-4 sm:p-5 flex flex-col gap-4 ${
                meta.hidden ? 'bg-zinc-50 dark:bg-zinc-900/40 opacity-75' : ''
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Live Dock Icon Preview */}
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] font-mono text-[#888888] w-5 text-right">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="w-20 h-[76px] flex items-center justify-center border border-[#EDEDEA] dark:border-[#2C2C2C] bg-[#FAFAF8] dark:bg-[#121212] p-1">
                    <div
                      style={{
                        width: `${clampedPreviewSize}px`,
                        height: `${clampedPreviewSize}px`,
                      }}
                      className={`rounded-[10px] overflow-hidden flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.34)] ${surfaceClass}`}
                    >
                      <DockIconArtwork
                        dockId={dockId}
                        imageUrl={customImageSafe || undefined}
                        badgeText={meta.badgeText}
                        alt={meta.label}
                      />
                    </div>
                  </div>
                </div>

                {/* Editable Metadata */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
                  <div>
                    <label
                      htmlFor={`dock-label-${dockId}`}
                      className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                    >
                      Tooltip Label
                    </label>
                    <input
                      id={`dock-label-${dockId}`}
                      type="text"
                      maxLength={42}
                      value={ov.label ?? meta.label}
                      onChange={(e) => onUpdateOverride(dockId, { label: e.target.value })}
                      className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>

                  {meta.defaultBadgeText ? (
                    <div>
                      <label
                        htmlFor={`dock-badge-${dockId}`}
                        className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                      >
                        Badge Text (max 4)
                      </label>
                      <input
                        id={`dock-badge-${dockId}`}
                        type="text"
                        maxLength={4}
                        placeholder={meta.defaultBadgeText}
                        value={ov.badgeText ?? meta.defaultBadgeText}
                        onChange={(e) => onUpdateOverride(dockId, { badgeText: e.target.value })}
                        className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  ) : meta.supportsHrefOverride ? (
                    <div>
                      <label
                        htmlFor={`dock-href-${dockId}`}
                        className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                      >
                        External Link URL
                      </label>
                      <input
                        id={`dock-href-${dockId}`}
                        type="url"
                        placeholder={fallbackHref || 'https://...'}
                        value={ov.href ?? meta.href ?? ''}
                        onChange={(e) => onUpdateOverride(dockId, { href: e.target.value })}
                        className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1">
                        Click Action
                      </div>
                      <div className="w-full bg-[#FAFAF8] dark:bg-[#141414] border border-[#EDEDEA] dark:border-[#2C2C2C] px-2.5 py-1.5 text-xs font-mono text-[#666666] dark:text-[#A8A8A8] truncate">
                        {meta.actionLabel}
                      </div>
                    </div>
                  )}

                  <div className="sm:col-span-2 lg:col-span-1">
                    <label
                      htmlFor={`dock-img-${dockId}`}
                      className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                    >
                      Custom Icon Image URL
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id={`dock-img-${dockId}`}
                        type="text"
                        placeholder="Built-in artwork"
                        value={ov.imageUrl ?? ''}
                        onChange={(e) => onUpdateOverride(dockId, { imageUrl: e.target.value })}
                        className="flex-1 min-w-0 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 text-xs font-mono"
                      />
                      <label
                        className="inline-flex items-center justify-center px-2.5 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer shrink-0"
                        title={`Upload custom image for ${meta.label}`}
                        aria-label={`Upload custom image for ${meta.label}`}
                      >
                        {uploadingDockId === dockId ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          disabled={uploadingDockId !== null}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadImage(dockId, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Action Controls */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onReorder(dockId, -1)}
                    className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
                    aria-label={`Move dock icon ${meta.label} up`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === groupIds.length - 1}
                    onClick={() => onReorder(dockId, 1)}
                    className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
                    aria-label={`Move dock icon ${meta.label} down`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleHidden(dockId)}
                    className={`p-1.5 border cursor-pointer ${
                      meta.hidden
                        ? 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                        : 'border-[#D8D8D5] dark:border-[#333333] text-emerald-700 dark:text-emerald-400'
                    }`}
                    title={meta.hidden ? 'Show in Dock' : 'Hide from Dock'}
                    aria-label={meta.hidden ? `Show ${meta.label} in Dock` : `Hide ${meta.label} from Dock`}
                  >
                    {meta.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateOverride(dockId, { hideOnMobile: !meta.hideOnMobile })
                    }
                    className={`p-1.5 border cursor-pointer ${
                      meta.hideOnMobile
                        ? 'border-[#D8D8D5] dark:border-[#333333] text-[#888888] opacity-65'
                        : 'border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300'
                    }`}
                    title={
                      meta.hideOnMobile
                        ? 'Hidden on mobile (<640px) — click to show'
                        : 'Visible on mobile (<640px) — click to hide'
                    }
                    aria-label={
                      meta.hideOnMobile
                        ? `Show ${meta.label} on mobile`
                        : `Hide ${meta.label} on mobile`
                    }
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(dockId)}
                    className="p-1.5 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title={meta.isCustom ? `Delete custom Dock icon ${meta.label}` : `Remove ${meta.label} from Dock (can be restored)`}
                    aria-label={`Delete dock icon ${meta.label}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  {hasOverride && !meta.isCustom && (
                    <button
                      type="button"
                      onClick={() => onResetSingle(dockId)}
                      className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] text-[#666666] hover:text-[#111111] dark:hover:text-[#F5F5F2] cursor-pointer"
                      title={`Reset ${meta.label} to default`}
                      aria-label={`Reset dock icon ${meta.label} to default`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {meta.editorHref && (
                    <AppLink
                      href={meta.editorHref}
                      className="inline-flex items-center gap-1 text-[11px] font-mono border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 hover:border-[#111111] dark:hover:border-[#F5F5F2]"
                    >
                      <span>Source</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </AppLink>
                  )}
                </div>
              </div>

              <div className="pl-0 lg:pl-8 flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#666666] dark:text-[#888888]">
                {meta.isCustom && (
                  <span className="px-1.5 py-0.5 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 uppercase font-bold">
                    Custom
                  </span>
                )}
                <span className="uppercase">{GROUP_BADGE_LABELS[meta.group] ?? meta.group} Group</span>
                <span>·</span>
                <span>{meta.actionLabel}</span>
                <span>·</span>
                <span>{meta.hideOnMobile ? 'Desktop only (<640px hidden)' : 'Shown on desktop & mobile'}</span>
                {meta.hidden && (
                  <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
                    Hidden
                  </span>
                )}
              </div>
            </div>
                );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Restore Deleted Built-In Dock Icons */}
      {deletedIds.length > 0 && (
        <div className="border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2.5">
          <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-900 dark:text-amber-200">
            Deleted Built-In Dock Icons ({deletedIds.length})
          </div>
          <p className="text-[11px] text-amber-800 dark:text-amber-300">
            These built-in Dock entries were removed from the Dock only. Their underlying portfolio windows and records are intact and can be restored here.
          </p>
          <div className="flex flex-wrap gap-2">
            {deletedIds.map((dockId) => {
              const meta = resolveDockItemMeta(dockId, dockConfig);
              if (!meta) return null;
              return (
                <button
                  key={dockId}
                  type="button"
                  onClick={() => onRestoreDeleted(dockId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono border border-amber-400 dark:border-amber-700 bg-white dark:bg-[#181818] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111] dark:hover:border-[#F5F5F2] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore {meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
