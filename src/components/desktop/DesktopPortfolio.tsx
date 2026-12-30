'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PortfolioData, ProjectItem } from '@/types';
import {
  bringIconToFront,
  buildDefaultPositions,
  buildDesktopItems,
  clampAllWindowsToViewport,
  clampIconPosition,
  closeWindowState,
  focusWindowState,
  getIconStackZIndex,
  isCompactViewport,
  minimizeWindowState,
  moveWindowState,
  openWindowState,
  resizeWindowState,
  restoreWindowState,
  toggleMaximizeWindowState,
  type DesktopItem,
  type DesktopPosition,
  type DesktopWindowKind,
  type DesktopWindowState,
  type LaunchOriginRect,
} from '@/lib/desktopLayout';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_WALLPAPER_URL,
  normalizeIconSizes,
} from '@/lib/siteSettings';
import { DesktopDock } from './DesktopDock';
import { DesktopIcon } from './DesktopIcon';
import { DesktopWindow } from './DesktopWindow';
import { WindowContents } from './WindowContents';

interface DesktopPortfolioProps {
  data: PortfolioData;
}

export const DesktopPortfolio: React.FC<DesktopPortfolioProps> = ({ data }) => {
  const items = useMemo(() => buildDesktopItems(data), [data]);
  const defaultPositions = useMemo(() => buildDefaultPositions(items), [items]);

  const [positions, setPositions] = useState<Record<string, DesktopPosition>>(defaultPositions);
  const [iconStackOrder, setIconStackOrder] = useState<string[]>(() => items.map((i) => i.id));
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [windows, setWindows] = useState<DesktopWindowState[]>([]);
  const [viewport, setViewport] = useState({ width: 1440, height: 900 });
  const [isMobile, setIsMobile] = useState(false);
  const [dockMetrics, setDockMetrics] = useState({
    height: 60,
    bottomOffset: 12,
    totalClearance: 72,
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);
  const [closeRequest, setCloseRequest] = useState<{ id: string; seq: number } | null>(null);

  const wallpaperUrl = wallpaperFailed
    ? DEFAULT_WALLPAPER_URL
    : data.settings?.wallpaperUrl || DEFAULT_WALLPAPER_URL;
  const accentColor = data.settings?.accentColor || DEFAULT_ACCENT_COLOR;
  const iconSizes = useMemo(
    () => normalizeIconSizes(data.settings?.uiCopy?.iconSizes),
    [data.settings?.uiCopy?.iconSizes]
  );

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLElement | null>(null);
  const [mobileFadeBottom, setMobileFadeBottom] = useState(false);
  const parallaxTargetRef = useRef({ x: 0, y: 0 });
  const parallaxCurrentRef = useRef({ x: 0, y: 0 });
  const parallaxRafRef = useRef<number | null>(null);

  const syncMobileScrollFade = useCallback(() => {
    const el = mobileScrollRef.current;
    if (!el || !isMobile) {
      setMobileFadeBottom(false);
      return;
    }
    const remaining = el.scrollHeight - el.clientHeight - el.scrollTop;
    setMobileFadeBottom(remaining > 6);
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile) {
      setMobileFadeBottom(false);
      return;
    }
    const raf = requestAnimationFrame(syncMobileScrollFade);
    window.addEventListener('resize', syncMobileScrollFade);
    window.addEventListener('orientationchange', syncMobileScrollFade);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncMobileScrollFade);
      window.removeEventListener('orientationchange', syncMobileScrollFade);
    };
  }, [isMobile, viewport.width, viewport.height, dockMetrics.totalClearance, items.length, syncMobileScrollFade]);

  useEffect(() => {
    setPositions(defaultPositions);
    setIconStackOrder((prev) => {
      const validIds = new Set(items.map((i) => i.id));
      const kept = prev.filter((id) => validIds.has(id));
      for (const item of items) {
        if (!kept.includes(item.id)) kept.push(item.id);
      }
      return kept;
    });
  }, [defaultPositions, items]);

  useEffect(() => {
    setWallpaperFailed(false);
  }, [data.settings?.wallpaperUrl]);

  useEffect(() => {
    let orientRaf: number | null = null;
    let orientTimer: number | null = null;

    const syncViewport = () => {
      // Use the CSS layout viewport (not visualViewport) so trackpad pinch-to-zoom
      // never shrinks/clamps open windows or flips desktop mode into mobile mode.
      const w = Math.round(window.innerWidth);
      const h = Math.round(window.innerHeight);
      const next = { width: w, height: h };
      setViewport(next);
      setIsMobile(isCompactViewport(w, h));
      setWindows((prev) => clampAllWindowsToViewport(prev, next));
    };

    const onOrientationChange = () => {
      syncViewport();
      if (orientRaf !== null) cancelAnimationFrame(orientRaf);
      orientRaf = requestAnimationFrame(syncViewport);
      if (orientTimer !== null) window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(syncViewport, 220);
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    syncViewport();
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', onOrientationChange);
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (orientRaf !== null) cancelAnimationFrame(orientRaf);
      if (orientTimer !== null) window.clearTimeout(orientTimer);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', onOrientationChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const topWindowId = useMemo(() => {
    const visible = windows.filter((w) => !w.minimized);
    if (visible.length === 0) return null;
    return visible.reduce((best, curr) => (curr.zIndex > best.zIndex ? curr : best)).id;
  }, [windows]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIconId(null);
        if (topWindowId) {
          setCloseRequest((prev) => ({ id: topWindowId, seq: (prev?.seq ?? 0) + 1 }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [topWindowId]);

  const handleOpenWindow = useCallback(
    (
      kind: DesktopWindowKind,
      title: string,
      refId?: string,
      originRect?: LaunchOriginRect,
      videoUrl?: string
    ) => {
      const windowId = kind === 'project' && refId ? `project-${refId}` : `${kind}`;
      const resolvedVideoUrl =
        videoUrl ??
        items.find(
          (i) =>
            !i.externalUrl &&
            i.videoUrl &&
            i.kind === kind &&
            (refId ? i.refId === refId : !i.refId)
        )?.videoUrl;
      setWindows((prev) =>
        openWindowState(
          prev,
          { id: windowId, kind, title, refId, videoUrl: resolvedVideoUrl, launchOrigin: originRect },
          viewport
        )
      );
    },
    [items, viewport]
  );

  const handleOpenIcon = useCallback(
    (item: DesktopItem, originRect?: LaunchOriginRect) => {
      setSelectedIconId(null);
      const windowTitle =
        item.kind === 'project'
          ? data.projects.items.find((p) => p.id === item.refId)?.title ?? item.label
          : item.kind === 'projects-index'
          ? 'PROJECTS'
          : item.kind === 'credentials'
          ? 'CREDENTIALS & RECOGNITION'
          : item.kind === 'about'
          ? 'ABOUT ME'
          : item.kind === 'community'
          ? 'LEADERSHIP & HACKATHON'
          : item.kind === 'experience'
          ? 'EXPERIENCE'
          : item.kind === 'toolkit'
          ? 'TECH STACK'
          : item.kind === 'education'
          ? 'EDUCATION'
          : item.kind === 'languages'
          ? 'LANGUAGES'
          : 'GET IN TOUCH';
      handleOpenWindow(item.kind, windowTitle, item.refId, originRect, item.videoUrl);
    },
    [data.projects.items, handleOpenWindow]
  );

  const handleOpenProjectFromIndex = useCallback(
    (project: ProjectItem) => {
      handleOpenWindow('project', project.title, project.id);
    },
    [handleOpenWindow]
  );

  const handleBringIconToFront = useCallback((id: string) => {
    setIconStackOrder((prev) => bringIconToFront(prev, id));
  }, []);

  const handleMoveIcon = useCallback((id: string, nextPos: DesktopPosition) => {
    const clamped = clampIconPosition(nextPos);
    setPositions((prev) => ({ ...prev, [id]: clamped }));
    setIconStackOrder((prev) => bringIconToFront(prev, id));
  }, []);

  const handleResetIcons = useCallback(() => {
    setPositions(defaultPositions);
    setIconStackOrder(items.map((i) => i.id));
    setSelectedIconId(null);
  }, [defaultPositions, items]);

  // Smooth inertial portrait parallax on the compositor thread (zero React re-renders per pixel)
  const stepParallax = useCallback(() => {
    const el = backdropRef.current;
    if (!el) {
      parallaxRafRef.current = null;
      return;
    }
    const target = parallaxTargetRef.current;
    const curr = parallaxCurrentRef.current;
    curr.x += (target.x - curr.x) * 0.1;
    curr.y += (target.y - curr.y) * 0.1;

    el.style.transform = `translate3d(${curr.x.toFixed(2)}px, ${curr.y.toFixed(2)}px, 0) scale(1.05)`;

    if (Math.abs(target.x - curr.x) > 0.04 || Math.abs(target.y - curr.y) > 0.04) {
      parallaxRafRef.current = requestAnimationFrame(stepParallax);
    } else {
      parallaxRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (parallaxRafRef.current !== null) {
        cancelAnimationFrame(parallaxRafRef.current);
      }
    };
  }, []);

  const handlePointerMoveStage = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isMobile || reducedMotion || e.pointerType === 'touch') return;
      if ((window.visualViewport?.scale ?? 1) > 1.01) return;
      parallaxTargetRef.current = {
        x: (e.clientX / (viewport.width || 1440) - 0.5) * -10,
        y: (e.clientY / (viewport.height || 900) - 0.5) * -8,
      };
      if (parallaxRafRef.current === null) {
        parallaxRafRef.current = requestAnimationFrame(stepParallax);
      }
    },
    [isMobile, reducedMotion, stepParallax, viewport.height, viewport.width]
  );

  const openKinds = useMemo(
    () => new Set<DesktopWindowKind>(windows.map((w) => w.kind)),
    [windows]
  );

  const minimizedWindows = useMemo(
    () => windows.filter((w) => w.minimized),
    [windows]
  );

  const outlookUrl = useMemo(() => {
    const to = (data.contact.email || data.personal.email || '').trim();
    return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(to)}`;
  }, [data.contact.email, data.personal.email]);

  const isLandscapeCompact = isMobile && viewport.width > viewport.height;

  return (
    <div
      data-compact={isMobile ? 'true' : 'false'}
      onPointerMove={handlePointerMoveStage}
      className={`macos-public-ui relative w-full min-h-dvh bg-[#FFFFFF] text-[#111111] select-none ${
        isMobile ? '' : 'h-dvh overflow-hidden'
      }`}
    >
      <h1 className="sr-only">
        {data.personal.name} {data.personal.surname} — {data.personal.tagline}
      </h1>

      {/* Pure edge-to-edge white gallery canvas with monumental soft-focus side-profile portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden bg-[#FFFFFF]"
      >
        <div
          ref={backdropRef}
          className="absolute inset-0 will-change-transform flex items-center justify-center"
          style={{
            transform:
              !isMobile && !reducedMotion
                ? 'translate3d(0px, 0px, 0) scale(1.05)'
                : 'scale(1.02)',
          }}
        >
          <img
            src={wallpaperUrl}
            alt=""
            onError={() => {
              if (!wallpaperFailed) setWallpaperFailed(true);
            }}
            className="w-full h-full object-cover object-center saturate-[0.96]"
          />
        </div>
        {isMobile && <div className="absolute inset-0 bg-white/62 pointer-events-none" />}
      </div>

      {/* Main interactive desktop canvas — zero navbar chrome on desktop */}
      <main
        ref={mobileScrollRef}
        id="main-content"
        onScroll={isMobile ? syncMobileScrollFade : undefined}
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.desktopCanvas === 'true') {
            setSelectedIconId(null);
          }
        }}
        style={
          isMobile
            ? {
                height: `calc(100dvh - ${dockMetrics.totalClearance + 10}px)`,
                ...(mobileFadeBottom
                  ? {
                      maskImage: 'linear-gradient(to bottom, #000 calc(100% - 28px), transparent 100%)',
                      WebkitMaskImage:
                        'linear-gradient(to bottom, #000 calc(100% - 28px), transparent 100%)',
                    }
                  : {}),
              }
            : undefined
        }
        className={`relative z-[10] w-full ${
          isMobile ? 'overflow-y-auto overflow-x-hidden overscroll-y-contain' : 'h-full'
        }`}
      >
        {/* Desktop free-form draggable Finder icon cluster */}
        {!isMobile && (
          <div data-desktop-canvas="true" className="relative w-full h-full">
            {items.map((item, idx) => (
              <DesktopIcon
                key={item.id}
                item={item}
                position={positions[item.id] ?? item.defaultPosition}
                stackZIndex={getIconStackZIndex(iconStackOrder, item.id)}
                active={
                  !item.externalUrl &&
                  windows.some(
                    (w) => w.kind === item.kind && (item.refId ? w.refId === item.refId : true)
                  )
                }
                selected={selectedIconId === item.id}
                accentColor={accentColor}
                iconSize={iconSizes.homeIconSize}
                viewportWidth={viewport.width}
                mode="desktop"
                href={item.externalUrl ? item.externalUrl : item.kind === 'contact' ? outlookUrl : undefined}
                entranceDelayMs={idx * 22}
                onSelect={setSelectedIconId}
                onBringToFront={handleBringIconToFront}
                onOpen={handleOpenIcon}
                onMove={handleMoveIcon}
              />
            ))}
          </div>
        )}

        {/* Mobile structured portrait backdrop + 3-column touch icon grid */}
        {isMobile && (
          <div
            data-desktop-canvas="true"
            style={{
              paddingTop: 'max(22px, calc(env(safe-area-inset-top, 0px) + 12px))',
              paddingBottom: '16px',
              paddingLeft: `max(${viewport.width < 360 ? '10px' : '14px'}, env(safe-area-inset-left, 0px))`,
              paddingRight: `max(${viewport.width < 360 ? '10px' : '14px'}, env(safe-area-inset-right, 0px))`,
            }}
            className="flex flex-col items-center gap-4"
          >
            <div className="text-center space-y-1 px-2">
              <div className="font-sans text-[14px] font-extrabold tracking-[0.12em] uppercase text-[#111111]">
                {data.personal.name} {data.personal.surname}
              </div>
              <p className="font-sans text-[11px] leading-[1.35] font-medium text-zinc-800 max-w-[280px]">
                {data.personal.tagline}
              </p>
            </div>

            <div
              data-desktop-canvas="true"
              className={`grid grid-cols-3 gap-x-1.5 min-[360px]:gap-x-2.5 gap-y-3.5 w-full place-items-stretch justify-items-center ${
                isLandscapeCompact ? 'max-w-[540px]' : 'max-w-[396px]'
              }`}
            >
              {items.map((item, idx) => (
                <DesktopIcon
                  key={item.id}
                  item={item}
                  position={item.defaultPosition}
                  active={
                    !item.externalUrl &&
                    windows.some(
                      (w) => w.kind === item.kind && (item.refId ? w.refId === item.refId : true)
                    )
                  }
                  selected={selectedIconId === item.id}
                  accentColor={accentColor}
                  iconSize={iconSizes.homeIconSize}
                  viewportWidth={viewport.width}
                  mode="mobile"
                  href={item.externalUrl ? item.externalUrl : item.kind === 'contact' ? outlookUrl : undefined}
                  entranceDelayMs={idx * 20}
                  onSelect={setSelectedIconId}
                  onOpen={handleOpenIcon}
                  onMove={handleMoveIcon}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Open macOS-style Windows Layer */}
      {windows.map((win) => (
        <DesktopWindow
          key={win.id}
          win={win}
          isTop={win.id === topWindowId}
          isMobile={isMobile}
          viewportWidth={viewport.width}
          dockClearancePx={dockMetrics.totalClearance}
          onFocus={(id) => setWindows((prev) => focusWindowState(prev, id))}
          onClose={(id) => setWindows((prev) => closeWindowState(prev, id))}
          onMinimize={(id) => setWindows((prev) => minimizeWindowState(prev, id))}
          onMove={(id, x, y) => setWindows((prev) => moveWindowState(prev, id, x, y, viewport))}
          onResize={(id, width, height) =>
            setWindows((prev) => resizeWindowState(prev, id, width, height, viewport))
          }
          onToggleMaximize={(id) => setWindows((prev) => toggleMaximizeWindowState(prev, id))}
          closeRequestSeq={closeRequest?.id === win.id ? closeRequest.seq : 0}
        >
          <WindowContents
            kind={win.kind}
            refId={win.refId}
            videoUrl={win.videoUrl}
            title={win.title}
            data={data}
            isCompact={isMobile}
            onOpenProject={handleOpenProjectFromIndex}
          />
        </DesktopWindow>
      ))}

      {/* Bottom Floating Frosted Glass Dock */}
      <DesktopDock
        isMobile={isMobile}
        openKinds={openKinds}
        minimizedWindows={minimizedWindows}
        githubUrl={data.personal.github}
        linkedinUrl={data.personal.linkedin}
        dockConfig={data.settings?.dockConfig}
        iconSize={iconSizes.dockIconSize}
        onMetricsChange={setDockMetrics}
        onOpenWindow={handleOpenWindow}
        onRestoreWindow={(id) => setWindows((prev) => restoreWindowState(prev, id))}
        onResetIcons={handleResetIcons}
      />
    </div>
  );
};
