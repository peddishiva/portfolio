'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_DOCK_ORDER,
  DEFAULT_WALLPAPER_URL,
  DOCK_ITEMS_CATALOG,
  SAFE_ACCENT_PRESETS,
  normalizeSiteSettings,
  resolveDockItemMeta,
  safeAssetUrl,
} from '@/lib/siteSettings';
import type { SiteSettings } from '@/types';
import { AppLink } from '@/components/NavigationContext';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';

export default function AdminAppearancePage() {
  const [settings, setSettings] = useState<SiteSettings>({
    wallpaperUrl: DEFAULT_WALLPAPER_URL,
    resumeUrl: undefined,
    accentColor: DEFAULT_ACCENT_COLOR,
    iconOverrides: {},
    dockConfig: { hiddenIds: [], order: [...DEFAULT_DOCK_ORDER], overrides: {} },
    uiCopy: {},
  });
  const [focusText, setFocusText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'wallpaper' | 'resume' | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [migrationMissing, setMigrationMissing] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        if (!supabase) return;
        const { data, error } = await supabase
          .from('site_settings')
          .select('*')
          .eq('id', 'default')
          .maybeSingle();

        if (error) {
          if (error.message?.toLowerCase().includes('site_settings')) {
            setMigrationMissing(true);
          }
          return;
        }
        if (data) {
          const normalized = normalizeSiteSettings(data);
          setSettings(normalized);
          setFocusText((normalized.uiCopy.primaryFocus ?? []).join(', '));
        }
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to load site settings.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const uploadFile = async (file: File, folder: 'wallpaper' | 'resume') => {
    setUploadingField(folder);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', folder);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error || 'Upload failed.');
      }
      if (folder === 'wallpaper') {
        setSettings((prev) => ({ ...prev, wallpaperUrl: body.url }));
        setSuccessMsg('Wallpaper uploaded. Click "Save Appearance Settings" to publish.');
      } else {
        setSettings((prev) => ({ ...prev, resumeUrl: body.url }));
        setSuccessMsg('Resume PDF uploaded. Click "Save Appearance Settings" to publish.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'File upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Supabase is not configured.');

      const parsedFocus = focusText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);

      const safeWallpaper = safeAssetUrl(settings.wallpaperUrl, DEFAULT_WALLPAPER_URL);
      const safeResume = settings.resumeUrl ? safeAssetUrl(settings.resumeUrl, '') || null : null;

      const payload = {
        id: 'default',
        wallpaper_url: safeWallpaper,
        resume_url: safeResume,
        accent_color: settings.accentColor,
        icon_overrides: settings.iconOverrides,
        dock_config: settings.dockConfig,
        ui_copy: {
          ...settings.uiCopy,
          primaryFocus: parsedFocus.length > 0 ? parsedFocus : undefined,
        },
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('site_settings').upsert(payload, { onConflict: 'id' });
      if (error) {
        if (error.message?.toLowerCase().includes('site_settings')) {
          setMigrationMissing(true);
          throw new Error(
            'Table "site_settings" does not exist yet. Run supabase/migrations/20261229_site_settings_and_storage.sql in your Supabase SQL Editor first.'
          );
        }
        throw error;
      }

      setSettings((prev) => ({
        ...prev,
        wallpaperUrl: safeWallpaper,
        resumeUrl: safeResume || undefined,
      }));
      setSuccessMsg('Appearance & UI settings saved. Reload the public portfolio to view updates.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save appearance settings.');
    } finally {
      setSaving(false);
    }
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

  const moveDockItem = (index: number, delta: -1 | 1) => {
    setSettings((prev) => {
      const order = [...prev.dockConfig.order];
      const nextIdx = index + delta;
      if (nextIdx < 0 || nextIdx >= order.length) return prev;
      [order[index], order[nextIdx]] = [order[nextIdx], order[index]];
      return { ...prev, dockConfig: { ...prev.dockConfig, order } };
    });
  };

  const catalogById = new Map(DOCK_ITEMS_CATALOG.map((item) => [item.id, item]));

  if (loading) {
    return (
      <div className="p-12 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
        Loading appearance settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8D8D5] dark:border-[#333333] pb-6">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            <Palette className="w-3.5 h-3.5" />
            <span>[ APPEARANCE &amp; UI CONTROLS ]</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Wallpaper, Theme &amp; Dock
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            Customize visual properties safely using allowlisted presets and validated media assets. Core Genie animations and security rules remain protected.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity disabled:opacity-60 self-start sm:self-auto cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Appearance Settings'}</span>
        </button>
      </div>

      {migrationMissing && (
        <div className="p-4 border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs space-y-1">
          <div className="font-bold">Database Migration Required for site_settings</div>
          <p className="text-[11px]">
            Run <code className="font-mono">supabase/migrations/20261229_site_settings_and_storage.sql</code> in your Supabase SQL Editor to enable saving appearance, dock, and icon overrides.
          </p>
        </div>
      )}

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

      {/* Wallpaper & Resume */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span>Desktop Portrait / Wallpaper</span>
            </h2>
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({ ...prev, wallpaperUrl: DEFAULT_WALLPAPER_URL }))
              }
              className="inline-flex items-center gap-1 text-[10px] font-mono text-[#666666] hover:text-[#111111] dark:hover:text-[#F5F5F2] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Default
            </button>
          </div>

          <div className="aspect-[16/9] rounded-md overflow-hidden border border-[#D8D8D5] dark:border-[#333333] bg-white flex items-center justify-center">
            <img
              src={safeAssetUrl(settings.wallpaperUrl, DEFAULT_WALLPAPER_URL)}
              alt="Wallpaper preview"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8]">
              Image URL (/assets/... or https://...)
            </label>
            <input
              type="text"
              value={settings.wallpaperUrl}
              onChange={(e) => setSettings((prev) => ({ ...prev, wallpaperUrl: e.target.value }))}
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
            />
          </div>

          <label className="inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer">
            {uploadingField === 'wallpaper' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploadingField === 'wallpaper' ? 'Uploading...' : 'Upload Image (max 5 MB)'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              disabled={uploadingField !== null}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadFile(file, 'wallpaper');
                e.target.value = '';
              }}
            />
          </label>
        </section>

        <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 space-y-5">
          <div className="space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Resume PDF &amp; Download Link</span>
            </h2>
            <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8]">
              When set, a Resume download button appears automatically inside both the About Me and Get In Touch windows.
            </p>
            <input
              type="text"
              placeholder="https://... or upload a PDF below"
              value={settings.resumeUrl || ''}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  resumeUrl: e.target.value.trim() || undefined,
                }))
              }
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer">
                {uploadingField === 'resume' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{uploadingField === 'resume' ? 'Uploading...' : 'Upload PDF (max 10 MB)'}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  disabled={uploadingField !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadFile(file, 'resume');
                    e.target.value = '';
                  }}
                />
              </label>

              {settings.resumeUrl && safeAssetUrl(settings.resumeUrl, '') && (
                <a
                  href={safeAssetUrl(settings.resumeUrl, '')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono underline"
                >
                  <span>Preview PDF</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EDEDEA] dark:border-[#262626] space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest">
              Selection Pill Accent Preset
            </h2>
            <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8]">
              Allowlisted macOS-safe highlight colors for hovered and selected desktop icon labels.
            </p>
            <div className="flex flex-wrap gap-2">
              {SAFE_ACCENT_PRESETS.map((preset) => {
                const selected = settings.accentColor.toUpperCase() === preset.hex.toUpperCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setSettings((prev) => ({ ...prev, accentColor: preset.hex }))}
                    className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-mono border cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#111111] dark:border-[#F5F5F2] font-bold bg-[#F5F5F2] dark:bg-[#222222]'
                        : 'border-[#D8D8D5] dark:border-[#333333] hover:border-[#888888]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: preset.hex }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Editable Window Headlines & Focus Tags */}
      <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 space-y-4">
        <div>
          <h2 className="text-xs font-mono font-bold uppercase tracking-widest">
            Editable Section &amp; Window Copy
          </h2>
          <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-1">
            Leave any field blank to use the default portfolio headline. Plain text only — no raw HTML or scripts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'aboutHeadline' as const, label: 'About Window Headline' },
            { key: 'projectsHeadline' as const, label: 'Projects Window Headline' },
            { key: 'toolkitHeadline' as const, label: 'Tech Stack Window Headline' },
            { key: 'experienceHeadline' as const, label: 'Experience Window Headline' },
            { key: 'communityHeadline' as const, label: 'Leadership Window Headline' },
            { key: 'credentialsHeadline' as const, label: 'Credentials Window Headline' },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                {field.label}
              </label>
              <input
                type="text"
                maxLength={120}
                value={settings.uiCopy[field.key] || ''}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    uiCopy: { ...prev.uiCopy, [field.key]: e.target.value || undefined },
                  }))
                }
                placeholder="Default headline"
                className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8] mb-1.5">
              Projects Subtitle / Supporting Text
            </label>
            <input
              type="text"
              maxLength={240}
              value={settings.uiCopy.projectsSupportingText || ''}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  uiCopy: { ...prev.uiCopy, projectsSupportingText: e.target.value || undefined },
                }))
              }
              placeholder="Default supporting text"
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8] mb-1.5">
              About Primary Focus Tags (comma-separated)
            </label>
            <input
              type="text"
              value={focusText}
              onChange={(e) => setFocusText(e.target.value)}
              placeholder="Applied AI, RAG Systems, Full-Stack"
              className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>
      </section>

      {/* Dock Visibility & Ordering */}
      <section className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest">
              Dock Visibility &amp; Order
            </h2>
            <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8] mt-0.5">
              Reorder or hide Dock shortcuts within their macOS Dock group (Stack, Apps, Social, Utility).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AppLink
              href="/admin/desktop#dock-icons"
              className="inline-flex items-center gap-1 text-[10px] font-mono border border-[#111111] dark:border-[#F5F5F2] px-2.5 py-1.5 font-bold hover:opacity-80"
            >
              <span>Edit Labels, Images &amp; Links</span>
            </AppLink>
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  dockConfig: {
                    hiddenIds: [],
                    order: [...DEFAULT_DOCK_ORDER],
                    overrides: prev.dockConfig.overrides ?? {},
                  },
                }))
              }
              className="inline-flex items-center gap-1 text-[10px] font-mono border border-[#D8D8D5] dark:border-[#333333] px-2.5 py-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Dock Order
            </button>
          </div>
        </div>

        <div className="border border-[#D8D8D5] dark:border-[#333333] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
          {settings.dockConfig.order.map((dockId, idx) => {
            const meta = catalogById.get(dockId);
            if (!meta) return null;
            const resolved = resolveDockItemMeta(dockId, settings.dockConfig);
            const hidden = settings.dockConfig.hiddenIds.includes(dockId);
            return (
              <div
                key={dockId}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-[10px] text-[#888888] w-5 text-right">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className={`font-bold truncate ${hidden ? 'opacity-45 line-through' : ''}`}>
                      {resolved?.label ?? meta.label}
                    </div>
                    <div className="font-mono text-[10px] uppercase text-[#666666] dark:text-[#888888]">
                      Group: {meta.group}
                      {resolved?.hideOnMobile ? ' · Hidden on narrow mobile' : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveDockItem(idx, -1)}
                    className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
                    aria-label={`Move ${meta.label} up`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === settings.dockConfig.order.length - 1}
                    onClick={() => moveDockItem(idx, 1)}
                    className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
                    aria-label={`Move ${meta.label} down`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleDockHidden(dockId)}
                    className={`p-1.5 border cursor-pointer ${
                      hidden
                        ? 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                        : 'border-[#D8D8D5] dark:border-[#333333] text-emerald-700 dark:text-emerald-400'
                    }`}
                    title={hidden ? 'Show in Dock' : 'Hide from Dock'}
                    aria-label={hidden ? `Show ${meta.label}` : `Hide ${meta.label}`}
                  >
                    {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </form>
  );
}
