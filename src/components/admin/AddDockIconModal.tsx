'use client';

import React, { useMemo, useState } from 'react';
import {
  CUSTOM_ICON_WINDOW_TARGETS,
  type DesktopWindowKind,
} from '@/lib/desktopLayout';
import {
  DEFAULT_DOCK_ICON_SIZE,
  resolveDockItemMeta,
  safeAssetUrl,
  safeExternalHttpUrl,
} from '@/lib/siteSettings';
import type { CustomDockItem, DockConfig, ProjectItem } from '@/types';
import {
  DockIconArtwork,
  getDockItemSurfaceClass,
} from '@/components/desktop/DockIconArtwork';
import { AlertCircle, Loader2, Plus, Upload, X } from 'lucide-react';

interface AddDockIconModalProps {
  dockConfig: DockConfig;
  projects: ProjectItem[];
  dockIconSize?: number;
  onClose: () => void;
  onAdd: (item: CustomDockItem, insertPositionInGroup: number) => void;
}

export const AddDockIconModal: React.FC<AddDockIconModalProps> = ({
  dockConfig,
  projects,
  dockIconSize = DEFAULT_DOCK_ICON_SIZE,
  onClose,
  onAdd,
}) => {
  const [label, setLabel] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [targetType, setTargetType] = useState<'window' | 'external'>('window');
  const [windowKind, setWindowKind] = useState<DesktopWindowKind>('projects-index');
  const [refId, setRefId] = useState<string>(projects[0]?.id ?? '');
  const [href, setHref] = useState('');
  const [group, setGroup] = useState<CustomDockItem['group']>('apps');
  const [positionInGroup, setPositionInGroup] = useState<number>(99);
  const [imageUrl, setImageUrl] = useState('');
  const [hideOnMobile, setHideOnMobile] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const groupCount = useMemo(
    () =>
      dockConfig.order.filter((id) => resolveDockItemMeta(id, dockConfig)?.group === group)
        .length,
    [dockConfig, group]
  );

  const effectivePosition = Math.min(groupCount, Math.max(0, positionInGroup));

  const previewId = useMemo(() => {
    const slug = label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 18);
    return `custom-dock-${slug || 'app'}`;
  }, [label]);

  const duplicateWarning = useMemo(() => {
    const cleanHref = targetType === 'external' ? safeExternalHttpUrl(href, '') : '';
    const existingMetas = dockConfig.order
      .map((id) => resolveDockItemMeta(id, dockConfig))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));

    if (cleanHref) {
      const sameLink = existingMetas.find(
        (m) => m.href && m.href.toLowerCase() === cleanHref.toLowerCase()
      );
      if (sameLink) {
        return `Note: "${sameLink.label}" already links to this URL in the Dock.`;
      }
    }
    const cleanLabel = label.trim().toLowerCase();
    if (cleanLabel) {
      const sameName = existingMetas.find((m) => m.label.toLowerCase() === cleanLabel);
      if (sameName) {
        return `Note: A Dock icon named "${sameName.label}" already exists.`;
      }
    }
    return null;
  }, [dockConfig, href, label, targetType]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setErrorMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'icons');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Image upload failed.');
      setImageUrl(body.url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if ((dockConfig.customItems?.length ?? 0) >= 16) {
      setErrorMsg('Maximum of 16 custom Dock icons reached.');
      return;
    }

    const cleanLabel = label.trim().slice(0, 42);
    if (!cleanLabel) {
      setErrorMsg('Please enter a display name for the new Dock icon.');
      return;
    }

    if (targetType === 'external') {
      const safeHref = safeExternalHttpUrl(href, '');
      if (!safeHref) {
        setErrorMsg('Please enter a valid external URL starting with https:// or http://.');
        return;
      }
    }

    const safeImg = imageUrl.trim() ? safeAssetUrl(imageUrl, '') : '';
    if (imageUrl.trim() && !safeImg) {
      setErrorMsg('Invalid image URL. Use /assets/... or https://...');
      return;
    }

    const slug = cleanLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 18);
    const existingIds = new Set<string>([
      ...dockConfig.order,
      ...(dockConfig.deletedIds ?? []),
      ...(dockConfig.customItems ?? []).map((c) => c.id),
    ]);
    let id = `custom-dock-${slug || 'app'}-${Date.now().toString(36).slice(-4)}`;
    let attempt = 1;
    while (existingIds.has(id)) {
      id = `custom-dock-${slug || 'app'}-${Date.now().toString(36).slice(-4)}-${attempt}`;
      attempt += 1;
    }

    const cleanBadge = badgeText.trim().slice(0, 4) || cleanLabel.slice(0, 2).toUpperCase();
    const item: CustomDockItem =
      targetType === 'external'
        ? {
            id,
            label: cleanLabel,
            group,
            targetType: 'external',
            href: safeExternalHttpUrl(href, ''),
            imageUrl: safeImg || undefined,
            badgeText: cleanBadge,
            hideOnMobile,
          }
        : {
            id,
            label: cleanLabel,
            group,
            targetType: 'window',
            windowKind,
            refId:
              windowKind === 'project'
                ? refId || projects[0]?.id
                : windowKind === 'community' && refId === 'hackathon'
                ? 'hackathon'
                : undefined,
            imageUrl: safeImg || undefined,
            badgeText: cleanBadge,
            hideOnMobile,
          };

    onAdd(item, effectivePosition);
  };

  const safePreview = imageUrl.trim() ? safeAssetUrl(imageUrl, '') : '';
  const surfaceClass = getDockItemSurfaceClass(previewId, Boolean(safePreview));
  const clampedPreviewSize = Math.max(32, Math.min(64, Math.round(dockIconSize)));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-dock-icon-title"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EDEDEA] dark:border-[#2A2A2A] pb-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
              [ NEW DOCK APPLICATION ]
            </div>
            <h3
              id="add-dock-icon-title"
              className="text-lg font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]"
            >
              Add Dock App Icon
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {duplicateWarning && (
          <div className="p-3 border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{duplicateWarning}</span>
          </div>
        )}

        {/* Live Dock Tile Preview */}
        <div className="border border-[#EDEDEA] dark:border-[#2C2C2C] bg-[#FAFAF8] dark:bg-[#121212] p-5 flex items-center justify-center flex-col gap-2.5">
          <div className="px-2.5 py-0.5 rounded-[5px] bg-[#1D1D1F]/90 text-white text-[11px] font-sans font-medium whitespace-nowrap">
            {label.trim() || 'App Name'}
          </div>
          <div
            style={{ width: `${clampedPreviewSize}px`, height: `${clampedPreviewSize}px` }}
            className={`rounded-[10px] overflow-hidden flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.34)] transition-all ${surfaceClass}`}
          >
            <DockIconArtwork
              dockId={previewId}
              imageUrl={safePreview || undefined}
              badgeText={badgeText.trim() || label.trim().slice(0, 2).toUpperCase() || 'AP'}
              alt={label.trim() || 'New Dock App'}
            />
          </div>
          <span className="text-[10px] font-mono text-[#666666] dark:text-[#888888]">
            Preview at {clampedPreviewSize}px Dock size
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="new-dock-label"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Display Name *
            </label>
            <input
              id="new-dock-label"
              type="text"
              required
              maxLength={42}
              placeholder="e.g. Resume PDF"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label
              htmlFor="new-dock-badge"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Monogram (max 4)
            </label>
            <input
              id="new-dock-badge"
              type="text"
              maxLength={4}
              placeholder={label.trim().slice(0, 2).toUpperCase() || 'AP'}
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            />
          </div>
        </div>

        {/* Click Action */}
        <div className="space-y-3">
          <div className="text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888]">
            Action When Clicked
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTargetType('window')}
              className={`px-3 py-2 text-xs font-mono border cursor-pointer ${
                targetType === 'window'
                  ? 'border-[#111111] dark:border-[#F5F5F2] bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111] font-bold'
                  : 'border-[#D8D8D5] dark:border-[#333333]'
              }`}
            >
              Open Portfolio Window
            </button>
            <button
              type="button"
              onClick={() => setTargetType('external')}
              className={`px-3 py-2 text-xs font-mono border cursor-pointer ${
                targetType === 'external'
                  ? 'border-[#111111] dark:border-[#F5F5F2] bg-[#111111] text-white dark:bg-[#F5F5F2] dark:text-[#111111] font-bold'
                  : 'border-[#D8D8D5] dark:border-[#333333]'
              }`}
            >
              Open External URL
            </button>
          </div>

          {targetType === 'window' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-dock-kind"
                  className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                >
                  Target Window
                </label>
                <select
                  id="new-dock-kind"
                  value={windowKind}
                  onChange={(e) => setWindowKind(e.target.value as DesktopWindowKind)}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
                >
                  {CUSTOM_ICON_WINDOW_TARGETS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {windowKind === 'project' && projects.length > 0 && (
                <div>
                  <label
                    htmlFor="new-dock-project"
                    className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                  >
                    Specific Project
                  </label>
                  <select
                    id="new-dock-project"
                    value={refId}
                    onChange={(e) => setRefId(e.target.value)}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {windowKind === 'community' && (
                <div>
                  <label
                    htmlFor="new-dock-community"
                    className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                  >
                    View Mode
                  </label>
                  <select
                    id="new-dock-community"
                    value={refId === 'hackathon' ? 'hackathon' : ''}
                    onChange={(e) => setRefId(e.target.value)}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
                  >
                    <option value="">Leadership View</option>
                    <option value="hackathon">Hackathon Highlight</option>
                  </select>
                </div>
              )}
            </div>
          ) : (
            <div>
              <label
                htmlFor="new-dock-href"
                className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
              >
                Destination URL (https://...) *
              </label>
              <input
                id="new-dock-href"
                type="url"
                required
                placeholder="https://example.com"
                value={href}
                onChange={(e) => setHref(e.target.value)}
                className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
              />
            </div>
          )}
        </div>

        {/* Custom Image Upload / URL */}
        <div>
          <label
            htmlFor="new-dock-image"
            className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
          >
            Custom Icon Image URL (optional — uses monogram squircle if blank)
          </label>
          <div className="flex gap-2">
            <input
              id="new-dock-image"
              type="text"
              placeholder="Upload an image or paste /assets/... or https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="flex-1 min-w-0 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            />
            <label className="inline-flex items-center gap-1.5 px-3 border border-[#D8D8D5] dark:border-[#333333] text-xs font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer shrink-0">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>Upload</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>

        {/* Group, Position & Mobile Visibility */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="new-dock-group"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Dock Group
            </label>
            <select
              id="new-dock-group"
              value={group}
              onChange={(e) => {
                setGroup(e.target.value as CustomDockItem['group']);
                setPositionInGroup(99);
              }}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            >
              <option value="stack">Stack Group</option>
              <option value="apps">Apps Group</option>
              <option value="social">Social Group</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="new-dock-pos"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Position in Group
            </label>
            <select
              id="new-dock-pos"
              value={effectivePosition}
              onChange={(e) => setPositionInGroup(Number(e.target.value))}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            >
              {Array.from({ length: groupCount + 1 }).map((_, idx) => (
                <option key={idx} value={idx}>
                  {idx === 0
                    ? 'First (#1)'
                    : idx === groupCount
                    ? `End (#${idx + 1})`
                    : `Position #${idx + 1}`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="w-full flex items-center gap-2 px-2.5 py-2 border border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] text-[11px] font-mono cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideOnMobile}
                onChange={(e) => setHideOnMobile(e.target.checked)}
                className="accent-[#111111] dark:accent-[#F5F5F2]"
              />
              <span>Desktop only</span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EDEDEA] dark:border-[#2A2A2A]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Dock Icon</span>
          </button>
        </div>
      </form>
    </div>
  );
};
