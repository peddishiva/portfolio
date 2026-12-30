'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import {
  DOCK_RESERVED_BOTTOM_PX,
  computeCompactWindowBottomPx,
  type DesktopWindowState,
} from '@/lib/desktopLayout';
import type { GenieRect } from '@/lib/genieMath';
import { resolveGenieTargetRect, startGenieOverlayAnimation } from '@/lib/runGenieAnimation';

function readComputedScale(transform: string): number {
  if (!transform || transform === 'none') return 1;
  try {
    if (typeof DOMMatrixReadOnly === 'function') {
      const m = new DOMMatrixReadOnly(transform);
      const sx = Math.hypot(m.a, m.b);
      return Number.isFinite(sx) && sx > 0 ? sx : 1;
    }
  } catch {
    // fallback below
  }
  const match = transform.match(/matrix\(([^,]+),/);
  if (match) {
    const parsed = Number.parseFloat(match[1]);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }
  return 1;
}

interface DesktopWindowProps {
  win: DesktopWindowState;
  isTop: boolean;
  isMobile: boolean;
  viewportWidth: number;
  dockClearancePx?: number;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, width: number, height: number) => void;
  onToggleMaximize: (id: string) => void;
  closeRequestSeq?: number;
  children: React.ReactNode;
}

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  win,
  isTop,
  isMobile,
  viewportWidth,
  dockClearancePx = 72,
  onFocus,
  onClose,
  onMinimize,
  onMove,
  onResize,
  onToggleMaximize,
  closeRequestSeq = 0,
  children,
}) => {
  const windowRef = useRef<HTMLDivElement | null>(null);
  const cancelGenieRef = useRef<(() => void) | null>(null);
  const prevMinimizedRef = useRef<boolean>(win.minimized);
  const lastTargetRectRef = useRef<GenieRect | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const resizeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originW: number;
    originH: number;
  } | null>(null);

  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [opening, setOpening] = useState(false);
  const [closing, setClosing] = useState(false);
  const hasLaunchedRef = useRef(false);
  const launchAnimRef = useRef<Animation | null>(null);
  const launchTimerRef = useRef<number | null>(null);
  const closeAnimRef = useRef<Animation | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const dragTransitionRafRef = useRef<number | null>(null);
  const dragDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const resizeRafRef = useRef<number | null>(null);
  const resizeDeltaRef = useRef<{ dw: number; dh: number }>({ dw: 0, dh: 0 });

  // Detect un-minimize synchronously during render so the raw window never flashes for 1 frame
  const justRestored = prevMinimizedRef.current && !win.minimized;
  const genieZIndex = isMobile ? 75 : 59;
  const isTopRef = useRef(isTop);
  isTopRef.current = isTop;

  const cancelLaunchAnim = useCallback(() => {
    if (launchTimerRef.current !== null) {
      window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = null;
    }
    if (launchAnimRef.current) {
      const anim = launchAnimRef.current;
      launchAnimRef.current = null;
      anim.cancel();
    }
    if (windowRef.current) {
      windowRef.current.style.willChange = '';
    }
    setOpening(false);
  }, []);

  useEffect(() => {
    const cancelInFlight = () => {
      cancelLaunchAnim();
      if (cancelGenieRef.current) {
        cancelGenieRef.current();
        cancelGenieRef.current = null;
        setAnimating(false);
      }
    };
    window.addEventListener('orientationchange', cancelInFlight);
    return () => {
      window.removeEventListener('orientationchange', cancelInFlight);
      if (cancelGenieRef.current) {
        cancelGenieRef.current();
        cancelGenieRef.current = null;
        // Allow Strict Mode re-mount to reveal the window instead of staying stuck hidden
        hasLaunchedRef.current = false;
        setAnimating(false);
      }
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
        launchTimerRef.current = null;
      }
      launchAnimRef.current?.cancel();
      closeAnimRef.current?.cancel();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
      }
      if (dragTransitionRafRef.current !== null) {
        cancelAnimationFrame(dragTransitionRafRef.current);
      }
      if (resizeRafRef.current !== null) {
        cancelAnimationFrame(resizeRafRef.current);
      }
    };
  }, [cancelLaunchAnim]);

  // Initial window open animation (all viewports):
  // Fixed-center scale 0.50 -> 1.005 -> 1.000 coupled directly to opacity = clamp(progress, 0, 1).
  // No vertical translation, no layout/filter/shadow animation during zoom.
  useLayoutEffect(() => {
    if (hasLaunchedRef.current || win.minimized || justRestored) return;
    hasLaunchedRef.current = true;
    const el = windowRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof el.animate !== 'function') return;

    const targetOpacity = isMobile || isTopRef.current ? 1 : 0.97;
    let active = true;
    let finished = false;

    el.style.willChange = 'transform, opacity';
    setOpening(true);

    const launchStops = [
      { offset: 0.0, progress: 0.0 },
      { offset: 0.16, progress: 0.34 },
      { offset: 0.32, progress: 0.59 },
      { offset: 0.48, progress: 0.78 },
      { offset: 0.64, progress: 0.91 },
      { offset: 0.78, progress: 0.985 },
      { offset: 0.89, progress: 1.01 },
      { offset: 1.0, progress: 1.0 },
    ];

    const anim = el.animate(
      launchStops.map(({ offset, progress }) => ({
        offset,
        transform: `scale(${(0.5 + 0.5 * progress).toFixed(4)})`,
        opacity: Math.min(1, Math.max(0, progress)) * targetOpacity,
      })),
      {
        duration: 320,
        easing: 'linear',
        fill: 'backwards',
      }
    );
    launchAnimRef.current = anim;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
        launchTimerRef.current = null;
      }
      if (launchAnimRef.current === anim) {
        launchAnimRef.current = null;
      }
      el.style.willChange = '';
      if (active) setOpening(false);
    };

    anim.onfinish = finish;
    anim.oncancel = () => {
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
        launchTimerRef.current = null;
      }
      if (launchAnimRef.current === anim) {
        launchAnimRef.current = null;
      }
      el.style.willChange = '';
      if (active) setOpening(false);
    };
    launchTimerRef.current = window.setTimeout(finish, 400);

    return () => {
      active = false;
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
        launchTimerRef.current = null;
      }
      if (launchAnimRef.current === anim) {
        launchAnimRef.current = null;
        anim.cancel();
      }
      el.style.willChange = '';
      if (!finished) {
        hasLaunchedRef.current = false;
      }
    };
  }, [win.minimized, justRestored, isMobile]);

  // Run reverse curved Genie animation synchronously before paint when restoring from the dock
  useLayoutEffect(() => {
    const wasMinimized = prevMinimizedRef.current;
    prevMinimizedRef.current = win.minimized;

    if (wasMinimized && !win.minimized) {
      const el = windowRef.current;
      if (!el) return;

      cancelLaunchAnim();
      cancelGenieRef.current?.();
      setAnimating(true);

      const restoreRect = el.getBoundingClientRect();
      // Always re-resolve live dock coordinates so resize/orientation changes never use stale rects
      const liveTarget = resolveGenieTargetRect(win.id, win.kind);
      const targetRect =
        liveTarget.width > 0 && liveTarget.height > 0
          ? liveTarget
          : lastTargetRectRef.current ?? liveTarget;
      lastTargetRectRef.current = targetRect;

      cancelGenieRef.current = startGenieOverlayAnimation({
        sourceEl: el,
        sourceRectOverride: {
          left: restoreRect.left,
          top: restoreRect.top,
          width: restoreRect.width,
          height: restoreRect.height,
        },
        targetRect,
        direction: 'restore',
        zIndex: genieZIndex,
        onComplete: () => {
          cancelGenieRef.current = null;
          flushSync(() => {
            setAnimating(false);
          });
        },
      });
    }
  }, [win.minimized, win.id, win.kind, genieZIndex, cancelLaunchAnim]);

  const handleMinimizeClick = useCallback(() => {
    const el = windowRef.current;
    if (!el || animating || closing) return;

    // Stop any in-flight open animation so Genie snapshots full clean geometry
    cancelLaunchAnim();

    const targetRect = resolveGenieTargetRect(win.id, win.kind);
    lastTargetRectRef.current = targetRect;

    cancelGenieRef.current?.();
    setAnimating(true);

    cancelGenieRef.current = startGenieOverlayAnimation({
      sourceEl: el,
      targetRect,
      direction: 'minimize',
      zIndex: genieZIndex,
      onComplete: () => {
        cancelGenieRef.current = null;
        flushSync(() => {
          setAnimating(false);
          onMinimize(win.id);
        });
      },
    });
  }, [animating, closing, cancelLaunchAnim, genieZIndex, onMinimize, win.id, win.kind]);

  const handleCloseClick = useCallback(() => {
    if (closing || animating) return;
    const el = windowRef.current;
    if (
      !el ||
      typeof el.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      cancelLaunchAnim();
      onClose(win.id);
      return;
    }

    // Read live computed opacity & scale if closing mid-open so exit never snaps
    const cs = window.getComputedStyle(el);
    const startOpacity = Number.parseFloat(cs.opacity);
    const safeOpacity = Number.isFinite(startOpacity) ? Math.min(1, Math.max(0, startOpacity)) : 1;
    const startScale = readComputedScale(cs.transform);
    const clampedStartScale = Math.min(1.02, Math.max(0.5, startScale));
    const closeFactors = [
      { offset: 0.0, ratio: 1.0 },
      { offset: 0.28, ratio: 0.65 },
      { offset: 0.54, ratio: 0.382 }, // ~scale 0.691 / opacity 0.383 from full open
      { offset: 0.78, ratio: 0.19 },  // ~scale 0.595 / opacity 0.190 from full open
      { offset: 1.0, ratio: 0.0 },
    ];

    cancelLaunchAnim();
    setClosing(true);
    el.style.willChange = 'transform, opacity';
    const anim = el.animate(
      closeFactors.map(({ offset, ratio }) => {
        const scale = 0.5 + (clampedStartScale - 0.5) * ratio;
        return {
          offset,
          transform: `scale(${scale.toFixed(4)})`,
          opacity: safeOpacity * ratio,
        };
      }),
      {
        duration: 240,
        easing: 'linear',
        fill: 'forwards',
      }
    );
    closeAnimRef.current = anim;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      closeAnimRef.current = null;
      onClose(win.id);
    };
    anim.onfinish = finish;
    closeTimerRef.current = window.setTimeout(finish, 320);
  }, [animating, closing, cancelLaunchAnim, onClose, win.id]);

  // Allow keyboard Escape close requests from DesktopPortfolio to use the same smooth exit animation
  const handledCloseSeqRef = useRef(closeRequestSeq);
  useEffect(() => {
    if (closeRequestSeq > handledCloseSeqRef.current) {
      handledCloseSeqRef.current = closeRequestSeq;
      handleCloseClick();
    }
  }, [closeRequestSeq, handleCloseClick]);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.maximized || e.button !== 0 || animating || closing) return;
    if ((e.target as HTMLElement).closest('button')) return;
    cancelLaunchAnim();
    if (!isTopRef.current) {
      onFocus(win.id);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    if (dragTransitionRafRef.current !== null) {
      cancelAnimationFrame(dragTransitionRafRef.current);
      dragTransitionRafRef.current = null;
    }
    dragDeltaRef.current = { dx: 0, dy: 0 };
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
    const el = windowRef.current;
    if (el) {
      el.style.transition = 'none';
      el.style.willChange = 'transform';
    }
    setDragging(true);
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    dragDeltaRef.current = {
      dx: e.clientX - state.startX,
      dy: e.clientY - state.startY,
    };
    if (dragRafRef.current === null) {
      dragRafRef.current = requestAnimationFrame(() => {
        dragRafRef.current = null;
        const el = windowRef.current;
        if (!el || !dragRef.current) return;
        const { dx, dy } = dragDeltaRef.current;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
    }
  };

  const handleTitlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore release failure
    }
    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    const finalDx = e.clientX - state.startX;
    const finalDy = e.clientY - state.startY;
    dragRef.current = null;
    dragDeltaRef.current = { dx: 0, dy: 0 };

    const el = windowRef.current;
    if (el) {
      // Keep transitions suppressed across the left/top commit so the window never snaps or slides back.
      el.style.transition = 'none';
    }

    flushSync(() => {
      setDragging(false);
      if (finalDx !== 0 || finalDy !== 0) {
        onMove(win.id, state.originX + finalDx, state.originY + finalDy);
      }
    });

    if (el) {
      // Clear transform strictly AFTER React commits the updated left/top styles.
      el.style.transform = '';
      el.style.willChange = '';
      // Force layout commit with transition:none before re-enabling transitions next frame.
      void el.offsetWidth;
      if (dragTransitionRafRef.current !== null) {
        cancelAnimationFrame(dragTransitionRafRef.current);
      }
      dragTransitionRafRef.current = requestAnimationFrame(() => {
        dragTransitionRafRef.current = requestAnimationFrame(() => {
          dragTransitionRafRef.current = null;
          if (windowRef.current && !dragRef.current) {
            windowRef.current.style.transition = '';
          }
        });
      });
    }
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.maximized || e.button !== 0 || animating || closing) return;
    e.stopPropagation();
    cancelLaunchAnim();
    onFocus(win.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeDeltaRef.current = { dw: 0, dh: 0 };
    resizeRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originW: win.width,
      originH: win.height,
    };
    setResizing(true);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = resizeRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    resizeDeltaRef.current = {
      dw: e.clientX - state.startX,
      dh: e.clientY - state.startY,
    };
    if (resizeRafRef.current === null) {
      resizeRafRef.current = requestAnimationFrame(() => {
        resizeRafRef.current = null;
        const el = windowRef.current;
        if (!el) return;
        const { dw, dh } = resizeDeltaRef.current;
        const nextW = Math.max(360, Math.min(window.innerWidth - 24, state.originW + dw));
        const nextH = Math.max(
          280,
          Math.min(window.innerHeight - DOCK_RESERVED_BOTTOM_PX - 16, state.originH + dh)
        );
        el.style.width = `${nextW}px`;
        el.style.height = `${nextH}px`;
      });
    }
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = resizeRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore release failure
    }
    if (resizeRafRef.current !== null) {
      cancelAnimationFrame(resizeRafRef.current);
      resizeRafRef.current = null;
    }
    const finalW = state.originW + (e.clientX - state.startX);
    const finalH = state.originH + (e.clientY - state.startY);
    resizeRef.current = null;
    resizeDeltaRef.current = { dw: 0, dh: 0 };
    setResizing(false);
    onResize(win.id, finalW, finalH);
  };

  const hideLiveWindow = animating || justRestored;
  const isHidden = win.minimized && !animating;

  // Keep mobile windows strictly underneath the Genie overlay (75) and Dock (80)
  const mobileBottomPx = computeCompactWindowBottomPx(dockClearancePx, 10);
  const basePositionStyle: React.CSSProperties = isMobile
    ? {
        top: 'max(10px, calc(env(safe-area-inset-top, 0px) + 6px))',
        bottom: `${mobileBottomPx}px`,
        left: 'max(8px, env(safe-area-inset-left, 0px))',
        right: 'max(8px, env(safe-area-inset-right, 0px))',
        zIndex: Math.min(72, Math.max(30, win.zIndex + 10)),
      }
    : win.maximized
    ? {
        left: 20,
        top: 24,
        width: 'calc(100vw - 40px)',
        height: `calc(100dvh - ${DOCK_RESERVED_BOTTOM_PX + 24}px)`,
        zIndex: win.zIndex,
      }
    : {
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  const desktopStyle: React.CSSProperties = {
    ...basePositionStyle,
    transformOrigin: 'center center',
    ...(isHidden ? { display: 'none' } : null),
    ...(hideLiveWindow || closing ? { pointerEvents: 'none' } : null),
    ...(hideLiveWindow ? { visibility: 'hidden' } : null),
  };

  return (
    <div
      ref={windowRef}
      role={isHidden ? undefined : 'dialog'}
      aria-label={isHidden ? undefined : win.title}
      aria-modal={isHidden ? undefined : isMobile}
      aria-hidden={isHidden ? true : undefined}
      data-window-id={win.id}
      data-window-state={closing ? 'closing' : opening ? 'opening' : animating ? 'genie' : 'open'}
      onMouseDown={() => {
        if (!hideLiveWindow && !closing && !win.minimized && !isTopRef.current) onFocus(win.id);
      }}
      style={desktopStyle}
      className={`flex flex-col overflow-hidden bg-[#EFEBEA] border border-black/10 ${
        dragging || resizing || hideLiveWindow || opening || closing
          ? 'transition-none'
          : 'transition-[left,top,width,height,box-shadow,opacity] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
      } ${
        isMobile
          ? 'fixed rounded-[12px] shadow-[0_14px_38px_rgba(0,0,0,0.22)]'
          : `fixed rounded-[10px] ${
              isTop
                ? 'shadow-[0_14px_38px_rgba(0,0,0,0.16),0_1px_4px_rgba(0,0,0,0.10)] ring-1 ring-black/6'
                : 'shadow-[0_8px_22px_rgba(0,0,0,0.10)] opacity-[0.97]'
            }`
      }`}
    >
      {/* Compact Finder-style title bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onDoubleClick={() => {
          if (!isMobile) onToggleMaximize(win.id);
        }}
        className={`shrink-0 flex items-center border-b border-black/8 bg-[#EFEBEA] select-none ${
          isMobile
            ? 'h-[46px] px-0.5 gap-1'
            : `h-[31px] px-2 gap-1.5 ${!win.maximized ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''}`
        }`}
      >
        {/* macOS traffic light dots: 44px non-overlapping touch targets on mobile, 20px compact targets on desktop */}
        <div className="flex items-center group/lights shrink-0">
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label={`Close ${win.title}`}
            className={`flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/30 shrink-0 ${
              isMobile ? 'w-[44px] h-[44px] active:bg-black/[0.06]' : 'w-[20px] h-[20px] -mx-[2px]'
            }`}
          >
            <span
              className={`rounded-full bg-[#FF5F57] group-hover/lights:bg-[#E0443E] border border-black/15 flex items-center justify-center transition-colors ${
                isMobile ? 'w-[12px] h-[12px]' : 'w-[9px] h-[9px]'
              }`}
            >
              <X
                className="w-[6px] h-[6px] text-[#4C0002] opacity-0 group-hover/lights:opacity-100 transition-opacity"
                strokeWidth={3}
              />
            </span>
          </button>
          <button
            type="button"
            onClick={handleMinimizeClick}
            aria-label={`Minimize ${win.title}`}
            className={`flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/30 shrink-0 ${
              isMobile ? 'w-[44px] h-[44px] active:bg-black/[0.06]' : 'w-[20px] h-[20px] -mx-[2px]'
            }`}
          >
            <span
              className={`rounded-full bg-[#FEBC2E] group-hover/lights:bg-[#E0A11B] border border-black/15 flex items-center justify-center transition-colors ${
                isMobile ? 'w-[12px] h-[12px]' : 'w-[9px] h-[9px]'
              }`}
            >
              <Minus
                className="w-[6px] h-[6px] text-[#7A4B00] opacity-0 group-hover/lights:opacity-100 transition-opacity"
                strokeWidth={3}
              />
            </span>
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={() => onToggleMaximize(win.id)}
              aria-label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
              className="w-[20px] h-[20px] -mx-[2px] flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/30"
            >
              <span className="w-[9px] h-[9px] rounded-full bg-[#28C840] group-hover/lights:bg-[#1AAB29] border border-black/15 flex items-center justify-center transition-colors">
                {win.maximized ? (
                  <Minimize2
                    className="w-[5.5px] h-[5.5px] text-[#004D0D] opacity-0 group-hover/lights:opacity-100 transition-opacity"
                    strokeWidth={2.8}
                  />
                ) : (
                  <Maximize2
                    className="w-[5.5px] h-[5.5px] text-[#004D0D] opacity-0 group-hover/lights:opacity-100 transition-opacity"
                    strokeWidth={2.8}
                  />
                )}
              </span>
            </button>
          )}
        </div>

        <h2
          className={`font-sans text-[13px] font-medium tracking-normal text-[#1D1D1F] flex-1 min-w-0 text-left ${
            isMobile ? 'leading-[1.2] line-clamp-2 pl-0.5' : 'leading-none truncate pl-1'
          }`}
        >
          {win.title}
        </h2>

        {isMobile && (
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label={`Dismiss ${win.title}`}
            className="w-[44px] h-[44px] flex items-center justify-center rounded-full text-zinc-600 active:bg-black/[0.06] active:scale-95 transition-all shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Body (opaque #EFEBEA so Genie snapshots never flash white) */}
      <div
        data-window-scroll-body="true"
        className={`@container flex-1 overflow-y-auto overflow-x-hidden overscroll-contain bg-[#EFEBEA] text-[#1D1D1F] ${
          isMobile ? 'p-3.5' : 'p-5'
        } ${dragging || resizing ? 'pointer-events-none select-none' : ''}`}
      >
        {children}
      </div>

      {/* Subtle desktop bottom-right corner resize grip */}
      {!isMobile && !win.maximized && (
        <div
          aria-hidden="true"
          data-window-resize-handle="true"
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          onPointerCancel={handleResizePointerUp}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize touch-none flex items-end justify-end p-[3px] opacity-40 hover:opacity-85 transition-opacity"
        >
          <span className="block w-2 h-2 border-r-[1.5px] border-b-[1.5px] border-black/45 rounded-br-[2px]" />
        </div>
      )}
    </div>
  );
};
