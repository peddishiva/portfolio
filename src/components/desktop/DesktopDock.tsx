'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DockConfig } from '@/types';
import {
  DEFAULT_DOCK_ICON_SIZE,
  DOCK_ICON_SIZE_MAX,
  DOCK_ICON_SIZE_MIN,
  getOrderedVisibleDockIds,
  resolveDockItemMeta,
} from '@/lib/siteSettings';
import type {
  DesktopWindowKind,
  DesktopWindowState,
  LaunchOriginRect,
} from '@/lib/desktopLayout';
import { DockIconArtwork, getDockItemSurfaceClass } from './DockIconArtwork';

export interface DockMetrics {
  height: number;
  bottomOffset: number;
  totalClearance: number;
}

interface DesktopDockProps {
  isMobile: boolean;
  openKinds: Set<DesktopWindowKind>;
  minimizedWindows: DesktopWindowState[];
  githubUrl: string;
  linkedinUrl: string;
  dockConfig?: DockConfig;
  iconSize?: number;
  onMetricsChange?: (metrics: DockMetrics) => void;
  onOpenWindow: (
    kind: DesktopWindowKind,
    title: string,
    refId?: string,
    originRect?: LaunchOriginRect
  ) => void;
  onRestoreWindow: (id: string) => void;
  onResetIcons: () => void;
}

interface DockButtonProps {
  label: string;
  isMobile: boolean;
  active?: boolean;
  onClick?: (originRect?: LaunchOriginRect) => void;
  bounceOnClick?: boolean;
  href?: string;
  external?: boolean;
  className?: string;
  hideOnMobile?: boolean;
  dataDockKind?: DesktopWindowKind;
  dataDockWindow?: string;
  dataMinimizeTarget?: boolean;
  onHoverTip?: (tip: { label: string; rect: DOMRect } | null) => void;
  children: React.ReactNode;
}

const DockItem: React.FC<DockButtonProps> = ({
  label,
  isMobile,
  active,
  onClick,
  bounceOnClick = false,
  href,
  external,
  className = '',
  hideOnMobile = false,
  dataDockKind,
  dataDockWindow,
  dataMinimizeTarget,
  onHoverTip,
  children,
}) => {
  const magRef = useRef<HTMLDivElement | null>(null);
  const bounceRef = useRef<HTMLButtonElement | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  const sharedClass = `relative flex items-center justify-center shrink-0 rounded-[10px] origin-bottom overflow-visible transition-[box-shadow,filter] duration-150 ease-out active:scale-95 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] shadow-[0_3px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.34)] will-change-transform ${
    isMobile
      ? 'w-[var(--dock-mobile-icon-size-sm,36px)] h-[var(--dock-mobile-icon-size-sm,36px)] min-[390px]:w-[var(--dock-mobile-icon-size,40px)] min-[390px]:h-[var(--dock-mobile-icon-size,40px)]'
      : 'w-[var(--dock-icon-size,40px)] h-[var(--dock-icon-size,40px)]'
  } ${className}`;

  const tooltip = !isMobile ? (
    <span
      role="tooltip"
      className="pointer-events-none block absolute left-1/2 -translate-x-1/2 z-50 px-2.5 py-[3px] rounded-[6px] bg-[#1D1D1F]/90 backdrop-blur-md text-white font-sans text-[11px] font-medium whitespace-nowrap opacity-0 translate-y-1 group-hover/dock:opacity-100 group-hover/dock:translate-y-0 group-has-[:focus-visible]/dock:opacity-100 group-has-[:focus-visible]/dock:translate-y-0 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_4px_12px_rgba(0,0,0,0.24)]"
      style={{ bottom: 'calc(100% + 12px + var(--dock-tip-lift, 0px))' }}
    >
      {label}
    </span>
  ) : null;

  const indicator = active ? (
    <span
      aria-hidden="true"
      className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 w-[4px] h-[4px] rounded-full bg-[#18181B]/80"
    />
  ) : null;

  const wrapperClass =
    hideOnMobile && isMobile ? 'hidden' : 'group/dock flex relative overflow-visible shrink-0';

  const triggerBounce = () => {
    const el = bounceRef.current;
    if (!el || !bounceOnClick) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.remove('mac-dock-bounce');
    void el.offsetWidth;
    el.classList.add('mac-dock-bounce');
  };

  const innerArtwork = (
    <span className="relative flex items-center justify-center w-full h-full rounded-[9px] overflow-hidden">
      {children}
    </span>
  );

  const handleHoverEnterPointer = (e: React.PointerEvent<HTMLElement>) => {
    lastPointerTypeRef.current = e.pointerType;
    if (!isMobile || !onHoverTip || e.pointerType === 'touch') return;
    onHoverTip({ label, rect: e.currentTarget.getBoundingClientRect() });
  };

  const handleHoverLeavePointer = (e: React.PointerEvent<HTMLElement>) => {
    if (!isMobile || !onHoverTip || e.pointerType === 'touch') return;
    onHoverTip(null);
  };

  const handleHoverEnterMouse = (e: React.MouseEvent<HTMLElement>) => {
    if (!isMobile || !onHoverTip || lastPointerTypeRef.current === 'touch') return;
    onHoverTip({ label, rect: e.currentTarget.getBoundingClientRect() });
  };

  const handleHoverLeaveMouse = () => {
    if (!isMobile || !onHoverTip) return;
    onHoverTip(null);
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    if (!isMobile || !onHoverTip) return;
    if (e.currentTarget.matches(':focus-visible')) {
      onHoverTip({ label, rect: e.currentTarget.getBoundingClientRect() });
    }
  };

  const handleBlur = () => {
    if (!isMobile || !onHoverTip) return;
    onHoverTip(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    lastPointerTypeRef.current = e.pointerType;
    if (isMobile && onHoverTip && e.pointerType === 'touch') {
      onHoverTip(null);
    }
  };

  if (href && external) {
    return (
      <div className={wrapperClass} data-dock-slot="true">
        {tooltip}
        <div ref={magRef} data-dock-mag="true" className="origin-bottom will-change-transform">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            onPointerDown={handlePointerDown}
            onPointerEnter={handleHoverEnterPointer}
            onPointerLeave={handleHoverLeavePointer}
            onMouseEnter={handleHoverEnterMouse}
            onMouseLeave={handleHoverLeaveMouse}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onClick={() => onHoverTip?.(null)}
            className={sharedClass}
          >
            {innerArtwork}
          </a>
        </div>
        {indicator}
      </div>
    );
  }

  return (
    <div
      className={wrapperClass}
      data-dock-slot="true"
      data-dock-kind={dataDockKind}
      data-dock-window={dataDockWindow}
      data-dock-minimize-target={dataMinimizeTarget ? 'true' : undefined}
    >
      {tooltip}
      <div ref={magRef} data-dock-mag="true" className="origin-bottom will-change-transform">
        <button
          ref={bounceRef}
          type="button"
          onPointerDown={handlePointerDown}
          onPointerEnter={handleHoverEnterPointer}
          onPointerLeave={handleHoverLeavePointer}
          onMouseEnter={handleHoverEnterMouse}
          onMouseLeave={handleHoverLeaveMouse}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onAnimationEnd={(e) => {
            e.currentTarget.classList.remove('mac-dock-bounce');
          }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onHoverTip?.(null);
            if (e.detail > 0) e.currentTarget.blur();
            triggerBounce();
            onClick?.({ left: r.left, top: r.top, width: r.width, height: r.height });
          }}
          aria-label={label}
          className={sharedClass}
        >
          {innerArtwork}
        </button>
      </div>
      {indicator}
    </div>
  );
};

const DockDivider: React.FC<{ isMobile: boolean; hideOnMobile?: boolean }> = ({
  isMobile,
  hideOnMobile = false,
}) => {
  if (isMobile && hideOnMobile) return null;
  return (
    <span
      aria-hidden="true"
      className="w-[1px] h-7 bg-black/15 mx-[3px] shrink-0"
    />
  );
};

export const DesktopDock: React.FC<DesktopDockProps> = ({
  isMobile,
  openKinds,
  minimizedWindows,
  githubUrl,
  linkedinUrl,
  dockConfig,
  iconSize = DEFAULT_DOCK_ICON_SIZE,
  onMetricsChange,
  onOpenWindow,
  onRestoreWindow,
  onResetIcons,
}) => {
  const navRef = useRef<HTMLElement | null>(null);
  const mobileTipRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerXRef = useRef<number | null>(null);
  const [mobileHoverTip, setMobileHoverTip] = useState<{
    label: string;
    centerX: number;
    navLeft: number;
  } | null>(null);
  const clampedIconSize = Math.max(
    DOCK_ICON_SIZE_MIN,
    Math.min(DOCK_ICON_SIZE_MAX, Math.round(iconSize))
  );

  const handleMobileHoverTip = useCallback(
    (tip: { label: string; rect: DOMRect } | null) => {
      if (!tip || !isMobile) {
        setMobileHoverTip(null);
        return;
      }
      const nav = navRef.current;
      if (!nav) {
        setMobileHoverTip(null);
        return;
      }
      const navRect = nav.getBoundingClientRect();
      setMobileHoverTip({
        label: tip.label,
        centerX: tip.rect.left + tip.rect.width / 2,
        navLeft: navRect.left,
      });
    },
    [isMobile]
  );

  const clearMobileHoverTip = useCallback(() => {
    setMobileHoverTip(null);
  }, []);

  useLayoutEffect(() => {
    if (!isMobile || !mobileHoverTip) return;
    const tipEl = mobileTipRef.current;
    if (!tipEl) return;
    const margin = 8;
    const halfW = tipEl.offsetWidth / 2;
    const minCenter = margin + halfW;
    const maxCenter = Math.max(minCenter, window.innerWidth - margin - halfW);
    const clampedCenter = Math.max(minCenter, Math.min(maxCenter, mobileHoverTip.centerX));
    tipEl.style.left = `${(clampedCenter - mobileHoverTip.navLeft).toFixed(1)}px`;
  }, [isMobile, mobileHoverTip]);

  const applyMagnification = useCallback(() => {
    rafRef.current = null;
    const nav = navRef.current;
    if (!nav) return;

    const nodes = Array.from(nav.querySelectorAll<HTMLElement>('[data-dock-mag="true"]'));
    const pointerX = pointerXRef.current;

    if (pointerX === null) {
      for (const el of nodes) {
        el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
        const slot = el.parentElement;
        if (slot) {
          slot.style.transition = 'margin 220ms cubic-bezier(0.22, 1, 0.36, 1)';
          slot.style.marginLeft = '';
          slot.style.marginRight = '';
          slot.style.zIndex = '';
          slot.style.setProperty('--dock-tip-lift', '0px');
        }
      }
      return;
    }

    const snap = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const radius = 165; // Authentic macOS neighbor influence radius (px)
    const maxScale = Math.min(1.65, 76 / Math.max(DOCK_ICON_SIZE_MIN, clampedIconSize));
    const maxLift = 22;
    const maxSpace = 12; // Horizontal breathing room so neighbors part like real macOS

    for (const el of nodes) {
      const slot = el.parentElement;
      const slotRect = slot ? slot.getBoundingClientRect() : el.getBoundingClientRect();
      const center = slotRect.left + slotRect.width / 2;
      const dist = Math.abs(pointerX - center);

      if (dist < radius) {
        const t = dist / radius;
        const influence = (Math.cos(t * Math.PI) + 1) * 0.5;
        const scale = 1 + (maxScale - 1) * influence;
        const lift = maxLift * influence;
        const space = maxSpace * influence;
        const extraHeight = (slotRect.height || clampedIconSize) * (scale - 1);
        const tipLift = lift + extraHeight;

        el.style.transition = snap ? 'none' : 'transform 50ms ease-out';
        el.style.transform = `translate3d(0, ${-lift.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        if (slot) {
          slot.style.transition = snap ? 'none' : 'margin 50ms ease-out';
          slot.style.marginLeft = `${space.toFixed(2)}px`;
          slot.style.marginRight = `${space.toFixed(2)}px`;
          slot.style.zIndex = String(Math.round(10 + influence * 20));
          slot.style.setProperty('--dock-tip-lift', `${tipLift.toFixed(1)}px`);
        }
      } else {
        el.style.transition = snap ? 'none' : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = 'translate3d(0, 0, 0) scale(1)';
        if (slot) {
          slot.style.transition = snap ? 'none' : 'margin 160ms cubic-bezier(0.22, 1, 0.36, 1)';
          slot.style.marginLeft = '0px';
          slot.style.marginRight = '0px';
          slot.style.zIndex = '';
          slot.style.setProperty('--dock-tip-lift', '0px');
        }
      }
    }
  }, [clampedIconSize]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !onMetricsChange) return;

    const report = () => {
      const rect = nav.getBoundingClientRect();
      if (rect.height <= 0) return;
      const height = Math.round(rect.height);
      const bottomOffset = Math.max(0, Math.round(window.innerHeight - rect.bottom));
      onMetricsChange({
        height,
        bottomOffset,
        totalClearance: Math.max(height + bottomOffset, Math.round(window.innerHeight - rect.top)),
      });
    };

    report();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(report) : null;
    ro?.observe(nav);
    window.addEventListener('resize', report);
    window.addEventListener('orientationchange', report);
    const settleTimer = window.setTimeout(report, 180);

    return () => {
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      window.removeEventListener('resize', report);
      window.removeEventListener('orientationchange', report);
    };
  }, [isMobile, minimizedWindows.length, clampedIconSize, onMetricsChange]);

  useEffect(() => {
    if (isMobile) {
      pointerXRef.current = null;
      const nav = navRef.current;
      if (nav) {
        const nodes = Array.from(nav.querySelectorAll<HTMLElement>('[data-dock-mag="true"]'));
        for (const el of nodes) {
          el.style.transform = '';
          const slot = el.parentElement;
          if (slot) {
            slot.style.marginLeft = '';
            slot.style.marginRight = '';
            slot.style.zIndex = '';
          }
        }
      }
    }
  }, [isMobile]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isMobile) {
      setMobileHoverTip(null);
      return;
    }
    const handleClear = () => setMobileHoverTip(null);
    window.addEventListener('resize', handleClear);
    window.addEventListener('orientationchange', handleClear);
    return () => {
      window.removeEventListener('resize', handleClear);
      window.removeEventListener('orientationchange', handleClear);
    };
  }, [isMobile, minimizedWindows.length]);

  const scheduleMagnification = (clientX: number) => {
    if (isMobile) return;
    pointerXRef.current = clientX;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(applyMagnification);
    }
  };

  const handleDockPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isMobile || e.pointerType === 'touch') return;
    scheduleMagnification(e.clientX);
  };

  const handleDockMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isMobile) return;
    scheduleMagnification(e.clientX);
  };

  const handleDockPointerLeave = () => {
    if (isMobile) {
      setMobileHoverTip(null);
      return;
    }
    pointerXRef.current = null;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(applyMagnification);
    }
  };

  const visibleIds = getOrderedVisibleDockIds(dockConfig);
  const tidyMeta = visibleIds.includes('util-tidy')
    ? resolveDockItemMeta('util-tidy', dockConfig)
    : null;

  const renderDockNode = (id: string) => {
    const fallbackHref =
      id === 'social-github' ? githubUrl : id === 'social-linkedin' ? linkedinUrl : undefined;
    const meta = resolveDockItemMeta(id, dockConfig, fallbackHref);
    if (!meta) return null;

    const surfaceClass = getDockItemSurfaceClass(id, Boolean(meta.imageUrl));
    const artwork = (
      <DockIconArtwork
        dockId={id}
        imageUrl={meta.imageUrl}
        badgeText={meta.badgeText}
        alt={meta.label}
      />
    );

    const hoverProp = isMobile ? handleMobileHoverTip : undefined;

    switch (id) {
      case 'stack-py':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('toolkit')}
            dataDockKind="toolkit"
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-1', rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'stack-nl':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('toolkit')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-2', rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'stack-fs':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('toolkit')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-3', rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'stack-n8n':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('toolkit')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('toolkit', 'TECH STACK', 'cat-4', rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'app-projects':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('projects-index')}
            dataDockKind="projects-index"
            active={openKinds.has('projects-index') || openKinds.has('project')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('projects-index', 'PROJECTS', undefined, rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'app-about':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('about')}
            dataDockKind="about"
            active={openKinds.has('about')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('about', 'ABOUT ME', undefined, rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'app-experience':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('experience')}
            dataDockKind="experience"
            active={openKinds.has('experience')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('experience', 'EXPERIENCE', undefined, rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'app-credentials':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('credentials')}
            dataDockKind="credentials"
            active={openKinds.has('credentials')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('credentials', 'CREDENTIALS & RECOGNITION', undefined, rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'social-github':
      case 'social-linkedin':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            href={meta.href}
            external
            hideOnMobile={meta.hideOnMobile}
            onHoverTip={hoverProp}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      case 'app-mail':
        return (
          <DockItem
            key={id}
            isMobile={isMobile}
            label={meta.label}
            hideOnMobile={meta.hideOnMobile}
            bounceOnClick={!openKinds.has('contact')}
            dataDockKind="contact"
            active={openKinds.has('contact')}
            onHoverTip={hoverProp}
            onClick={(rect) => onOpenWindow('contact', 'GET IN TOUCH', undefined, rect)}
            className={surfaceClass}
          >
            {artwork}
          </DockItem>
        );
      default:
        if (meta.isCustom) {
          if (meta.targetType === 'external' && meta.href) {
            return (
              <DockItem
                key={id}
                isMobile={isMobile}
                label={meta.label}
                href={meta.href}
                external
                hideOnMobile={meta.hideOnMobile}
                onHoverTip={hoverProp}
                className={surfaceClass}
              >
                {artwork}
              </DockItem>
            );
          }
          const kind = (meta.windowKind as DesktopWindowKind) || 'projects-index';
          const windowTitle =
            kind === 'projects-index'
              ? 'PROJECTS'
              : kind === 'about'
              ? 'ABOUT ME'
              : kind === 'experience'
              ? 'EXPERIENCE'
              : kind === 'credentials'
              ? 'CREDENTIALS & RECOGNITION'
              : kind === 'toolkit'
              ? 'TECH STACK'
              : kind === 'community'
              ? 'LEADERSHIP & HACKATHON'
              : kind === 'education'
              ? 'EDUCATION'
              : kind === 'languages'
              ? 'LANGUAGES'
              : kind === 'contact'
              ? 'GET IN TOUCH'
              : meta.label.toUpperCase();
          return (
            <DockItem
              key={id}
              isMobile={isMobile}
              label={meta.label}
              hideOnMobile={meta.hideOnMobile}
              bounceOnClick={!openKinds.has(kind)}
              dataDockKind={kind}
              active={openKinds.has(kind)}
              onHoverTip={hoverProp}
              onClick={(rect) => onOpenWindow(kind, windowTitle, meta.refId, rect)}
              className={surfaceClass}
            >
              {artwork}
            </DockItem>
          );
        }
        return null;
    }
  };

  const orderedStack = visibleIds.filter(
    (id) => resolveDockItemMeta(id, dockConfig)?.group === 'stack'
  );
  const orderedApps = visibleIds.filter(
    (id) => resolveDockItemMeta(id, dockConfig)?.group === 'apps'
  );
  const orderedSocial = visibleIds.filter(
    (id) => resolveDockItemMeta(id, dockConfig)?.group === 'social'
  );

  const stackAllHiddenOnMobile =
    orderedStack.length > 0 &&
    orderedStack.every((id) => resolveDockItemMeta(id, dockConfig)?.hideOnMobile);
  const appsAllHiddenOnMobile =
    orderedApps.length > 0 &&
    orderedApps.every((id) => resolveDockItemMeta(id, dockConfig)?.hideOnMobile);
  const socialAllHiddenOnMobile =
    orderedSocial.length > 0 &&
    orderedSocial.every((id) => resolveDockItemMeta(id, dockConfig)?.hideOnMobile);

  const mobile40Size = Math.max(34, Math.min(42, Math.round(clampedIconSize * (38 / 40))));
  const mobile36Size = Math.max(32, Math.min(38, Math.round(clampedIconSize * (34 / 40))));

  return (
    <nav
      ref={navRef}
      aria-label="Portfolio Dock"
      onPointerMove={handleDockPointerMove}
      onPointerLeave={handleDockPointerLeave}
      onMouseMove={handleDockMouseMove}
      onMouseLeave={handleDockPointerLeave}
      style={{
        ['--dock-icon-size' as string]: `${clampedIconSize}px`,
        ['--dock-mobile-icon-size' as string]: `${mobile40Size}px`,
        ['--dock-mobile-icon-size-sm' as string]: `${mobile36Size}px`,
        ...(isMobile
          ? {
              bottom: 'calc(max(10px, env(safe-area-inset-bottom, 0px)) + 2px)',
              maxWidth: 'calc(100vw - 16px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))',
            }
          : {
              bottom: '50px',
            }),
      }}
      className={`mac-dock-arrive fixed left-1/2 -translate-x-1/2 z-[80] flex items-center ${
        isMobile
          ? 'overflow-visible rounded-[15px] py-[5px] px-[8px]'
          : 'overflow-visible h-[66px] px-3.5 lg:px-[20px] max-w-[calc(100vw-20px)] gap-[9px] lg:gap-[15px]'
      }`}
    >
      {/* Translucent glass surface behind opaque icons (zero backdrop blur, zero bright border) */}
      <div
        aria-hidden="true"
        data-dock-glass="true"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.10)',
          borderRadius: '15px',
          boxShadow: '1px 2px 3px rgba(0, 0, 0, 0.25)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Mobile floating hover tooltip rendered outside scrollable track so it never clips */}
      {isMobile && mobileHoverTip && (
        <span
          ref={mobileTipRef}
          role="tooltip"
          data-dock-mobile-tooltip="true"
          style={{
            bottom: 'calc(100% + 10px)',
            left: `${(mobileHoverTip.centerX - mobileHoverTip.navLeft).toFixed(1)}px`,
          }}
          className="pointer-events-none absolute -translate-x-1/2 z-50 max-w-[calc(100vw-16px)] truncate px-2.5 py-[3px] rounded-[6px] bg-[#1D1D1F]/90 backdrop-blur-md text-white font-sans text-[11px] font-medium whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.24)]"
        >
          {mobileHoverTip.label}
        </span>
      )}

      {/* Inner Dock row: scrollable & contained on mobile, overflow-visible for magnification on desktop */}
      <div
        data-dock-track="true"
        onScroll={isMobile ? clearMobileHoverTip : undefined}
        className={`relative z-10 flex items-center min-w-0 ${
          isMobile
            ? 'gap-[6px] max-w-full overflow-x-auto overflow-y-hidden overscroll-x-contain no-scrollbar pt-[3px] pb-[7px] px-[2px] rounded-[12px]'
            : 'gap-[9px] lg:gap-[15px] overflow-visible'
        }`}
      >
        {orderedStack.map((id) => renderDockNode(id))}
        {orderedStack.length > 0 && orderedApps.length > 0 && (
          <DockDivider
            isMobile={isMobile}
            hideOnMobile={stackAllHiddenOnMobile || appsAllHiddenOnMobile}
          />
        )}

        {/* macOS App Style Portfolio Icons */}
        {orderedApps.map((id) => renderDockNode(id))}
        {orderedSocial.length > 0 && (orderedApps.length > 0 || orderedStack.length > 0) && (
          <DockDivider
            isMobile={isMobile}
            hideOnMobile={
              socialAllHiddenOnMobile || (appsAllHiddenOnMobile && stackAllHiddenOnMobile)
            }
          />
        )}

        {/* Authentic MacBook-style Social & Mail Icons */}
        {orderedSocial.map((id) => renderDockNode(id))}

        {/* Minimized Windows Tray (internally scrollable on compact viewports when multiple windows exist) */}
        {minimizedWindows.length > 0 && (
          <>
            <DockDivider isMobile={isMobile} />
            <div
              data-dock-minimized-tray="true"
              onScroll={isMobile ? clearMobileHoverTip : undefined}
              className={`flex items-center shrink-0 ${
                isMobile
                  ? 'gap-[6px] max-w-[136px] overflow-x-auto overflow-y-hidden overscroll-x-contain no-scrollbar py-[1px]'
                  : 'gap-[9px] lg:gap-[15px] max-w-none overflow-visible'
              }`}
            >
              {minimizedWindows.map((win) => (
                <DockItem
                  key={win.id}
                  isMobile={isMobile}
                  label={`Restore ${win.title}`}
                  dataDockWindow={win.id}
                  onHoverTip={isMobile ? handleMobileHoverTip : undefined}
                  onClick={() => onRestoreWindow(win.id)}
                  className="bg-gradient-to-b from-[#FFFFFF] to-[#EAEAEF] border border-black/15 p-0 overflow-hidden"
                >
                  <div className="w-full h-full flex flex-col">
                    <div className="h-[10px] px-1 bg-[#F2F2F5] border-b border-black/10 flex items-center gap-[2px]">
                      <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#FF5F57]" />
                      <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#FEBC2E]" />
                      <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#28C840]" />
                    </div>
                    <div className="flex-1 flex flex-col items-center justify-center px-0.5 gap-[2px]">
                      <span className="font-sans text-[6px] font-semibold tracking-tight uppercase text-[#18181B] leading-none truncate w-full text-center">
                        {win.title.split(' ')[0]}
                      </span>
                      <span className="w-5 h-[2px] rounded-full bg-black/15" />
                      <span className="w-4 h-[2px] rounded-full bg-black/10" />
                    </div>
                  </div>
                </DockItem>
              ))}
            </div>
          </>
        )}

        {tidyMeta && (
          <>
            <DockDivider isMobile={isMobile} hideOnMobile={tidyMeta.hideOnMobile} />
            <DockItem
              isMobile={isMobile}
              label={tidyMeta.label}
              hideOnMobile={tidyMeta.hideOnMobile}
              dataMinimizeTarget
              onHoverTip={isMobile ? handleMobileHoverTip : undefined}
              onClick={onResetIcons}
              className={getDockItemSurfaceClass('util-tidy', Boolean(tidyMeta.imageUrl))}
            >
              <DockIconArtwork
                dockId="util-tidy"
                imageUrl={tidyMeta.imageUrl}
                alt={tidyMeta.label}
              />
            </DockItem>
          </>
        )}
      </div>
    </nav>
  );
};
