'use client';

import React, { useState } from 'react';
import {
  CUSTOM_ICON_ARTWORK_OPTIONS,
  CUSTOM_ICON_WINDOW_TARGETS,
  findFreeDesktopSlot,
  type DesktopArtworkVariant,
  type DesktopItem,
  type DesktopWindowKind,
} from '@/lib/desktopLayout';
import { safeAssetUrl, safeExternalHttpUrl } from '@/lib/siteSettings';
import type { DesktopIconOverride, ProjectItem } from '@/types';
import { DesktopIconArtwork } from '@/components/desktop/DesktopIconArtwork';
import { AlertCircle, Loader2, Plus, Upload, X } from 'lucide-react';

interface AddHomeIconModalProps {
  existingItems: DesktopItem[];
  projects: ProjectItem[];
  onClose: () => void;
  onAdd: (id: string, override: DesktopIconOverride) => void;
}

export const AddHomeIconModal: React.FC<AddHomeIconModalProps> = ({
  existingItems,
  projects,
  onClose,
  onAdd,
}) => {
  const freeSlot = findFreeDesktopSlot(existingItems);

  const [label, setLabel] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [targetType, setTargetType] = useState<'window' | 'external'>('window');
  const [windowKind, setWindowKind] = useState<DesktopWindowKind>('projects-index');
  const [refId, setRefId] = useState<string>(projects[0]?.id ?? '');
  const [href, setHref] = useState('');
  const [artwork, setArtwork] = useState<DesktopArtworkVariant>('career-advisor');
  const [shape, setShape] = useState<'square' | 'wide' | 'portrait'>('square');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [posX, setPosX] = useState<number>(Math.round(freeSlot.x));
  const [posY, setPosY] = useState<number>(Math.round(freeSlot.y));
  const [labelTone, setLabelTone] = useState<'dark' | 'light'>('dark');
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleUploadVideo = async (file: File) => {
    setUploadingVideo(true);
    setErrorMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'videos');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Video upload failed.');
      setVideoUrl(body.url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanLabel = label.trim().slice(0, 42);
    if (!cleanLabel) {
      setErrorMsg('Please enter a label for the new Home-Screen icon.');
      return;
    }

    if (targetType === 'external') {
      const safeHref = safeExternalHttpUrl(href, '');
      if (!safeHref) {
        setErrorMsg('Please enter a valid external URL starting with https:// or http://.');
        return;
      }
    }

    if (imageUrl.trim() && !safeAssetUrl(imageUrl, '')) {
      setErrorMsg('Invalid image URL. Use /assets/... or https://...');
      return;
    }

    if (targetType === 'window' && videoUrl.trim() && !safeAssetUrl(videoUrl, '')) {
      setErrorMsg('Invalid video URL. Use /assets/... or https://...');
      return;
    }

    const slug = cleanLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20);
    const id = `custom-${slug || 'icon'}-${Date.now().toString(36).slice(-5)}`;

    const override: DesktopIconOverride = {
      isCustom: true,
      label: cleanLabel,
      subtitle: subtitle.trim().slice(0, 48) || undefined,
      targetType,
      windowKind: targetType === 'window' ? windowKind : 'contact',
      refId:
        targetType === 'window' && windowKind === 'project'
          ? refId || projects[0]?.id
          : targetType === 'window' && windowKind === 'community' && refId === 'hackathon'
          ? 'hackathon'
          : undefined,
      href: targetType === 'external' ? safeExternalHttpUrl(href, '') : undefined,
      artwork,
      shape,
      imageUrl: imageUrl.trim() ? safeAssetUrl(imageUrl, '') : undefined,
      videoUrl:
        targetType === 'window' && windowKind !== 'contact' && videoUrl.trim()
          ? safeAssetUrl(videoUrl, '')
          : undefined,
      posX: Math.max(5, Math.min(95, Math.round(posX))),
      posY: Math.max(7, Math.min(81, Math.round(posY))),
      labelTone,
      hidden: false,
      order: existingItems.length,
    };

    onAdd(id, override);
  };

  const safePreview = imageUrl.trim() ? safeAssetUrl(imageUrl, '') : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-home-icon-title"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EDEDEA] dark:border-[#2A2A2A] pb-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
              [ NEW HOME-SCREEN SHORTCUT ]
            </div>
            <h3
              id="add-home-icon-title"
              className="text-lg font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]"
            >
              Add Home-Screen Icon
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

        {/* Live Preview */}
        <div className="border border-[#EDEDEA] dark:border-[#2C2C2C] bg-[#FAFAF8] dark:bg-[#121212] p-4 flex items-center justify-center flex-col gap-2">
          <div className="rounded-[2px] overflow-hidden">
            {safePreview ? (
              <img
                src={safePreview}
                alt="New icon preview"
                className={`${
                  shape === 'wide'
                    ? 'w-[96px] h-[64px]'
                    : shape === 'portrait'
                    ? 'w-[68px] h-[88px]'
                    : 'w-[76px] h-[76px]'
                } object-cover rounded-[3px] border border-black/10 bg-white`}
              />
            ) : (
              <DesktopIconArtwork variant={artwork} shape={shape} />
            )}
          </div>
          <span
            className={`px-1.5 py-0.5 rounded-[4px] font-sans text-[10px] font-semibold uppercase tracking-wide ${
              labelTone === 'light'
                ? 'bg-zinc-900/80 text-white'
                : 'text-[#18181B] dark:text-[#F5F5F2]'
            }`}
          >
            {label.trim() || 'ICON LABEL'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="new-icon-label"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Label *
            </label>
            <input
              id="new-icon-label"
              type="text"
              required
              maxLength={42}
              placeholder="e.g. MY RESUME"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label
              htmlFor="new-icon-subtitle"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Subtitle (optional)
            </label>
            <input
              id="new-icon-subtitle"
              type="text"
              maxLength={48}
              placeholder="e.g. PDF · 2025"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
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
              Open External Link
            </button>
          </div>

          {targetType === 'window' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="new-icon-kind"
                  className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                >
                  Target Window
                </label>
                <select
                  id="new-icon-kind"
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
                    htmlFor="new-icon-project"
                    className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                  >
                    Specific Project
                  </label>
                  <select
                    id="new-icon-project"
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
                    htmlFor="new-icon-community"
                    className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
                  >
                    View Mode
                  </label>
                  <select
                    id="new-icon-community"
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
                htmlFor="new-icon-href"
                className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
              >
                Destination URL (https://...) *
              </label>
              <input
                id="new-icon-href"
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

        {/* Artwork & Image */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="new-icon-artwork"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Built-in Style
            </label>
            <select
              id="new-icon-artwork"
              value={artwork}
              onChange={(e) => setArtwork(e.target.value as DesktopArtworkVariant)}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            >
              {CUSTOM_ICON_ARTWORK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="new-icon-shape"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Shape
            </label>
            <select
              id="new-icon-shape"
              value={shape}
              onChange={(e) => setShape(e.target.value as 'square' | 'wide' | 'portrait')}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            >
              <option value="square">Square</option>
              <option value="wide">Wide Card</option>
              <option value="portrait">Portrait Doc</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="new-icon-image"
            className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
          >
            Custom Image URL (optional — overrides built-in style)
          </label>
          <div className="flex gap-2">
            <input
              id="new-icon-image"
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

        {targetType === 'window' && windowKind !== 'contact' && (
          <div>
            <label
              htmlFor="new-icon-video"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Window Video URL (optional · holds paused until clicked)
            </label>
            <div className="flex gap-2">
              <input
                id="new-icon-video"
                type="text"
                placeholder="Upload MP4/WebM/MOV or paste /assets/... or https://..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="flex-1 min-w-0 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
              />
              <label className="inline-flex items-center gap-1.5 px-3 border border-[#D8D8D5] dark:border-[#333333] text-xs font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer shrink-0">
                {uploadingVideo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploadingVideo ? 'Uploading…' : 'Upload'}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/ogg"
                  className="hidden"
                  disabled={uploadingVideo}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadVideo(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {/* Position & Label Contrast */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="new-icon-posx"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              X Position (%)
            </label>
            <input
              id="new-icon-posx"
              type="number"
              min={5}
              max={95}
              value={posX}
              onChange={(e) => setPosX(Number(e.target.value))}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="new-icon-posy"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Y Position (%)
            </label>
            <input
              id="new-icon-posy"
              type="number"
              min={7}
              max={81}
              value={posY}
              onChange={(e) => setPosY(Number(e.target.value))}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="new-icon-tone"
              className="block text-[9px] font-mono uppercase tracking-wider text-[#666666] dark:text-[#888888] mb-1"
            >
              Label Ink
            </label>
            <select
              id="new-icon-tone"
              value={labelTone}
              onChange={(e) => setLabelTone(e.target.value as 'dark' | 'light')}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-2 text-xs font-mono"
            >
              <option value="dark">Dark (Light bg)</option>
              <option value="light">White (Dark bg)</option>
            </select>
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
            disabled={uploading || uploadingVideo}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Icon</span>
          </button>
        </div>
      </form>
    </div>
  );
};
