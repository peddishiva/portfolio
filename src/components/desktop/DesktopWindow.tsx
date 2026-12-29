'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import type { DesktopWindowState } from '@/lib/desktopLayout';
import type { GenieRect } from '@/lib/genieMath';
import { resolveGenieTargetRect, startGenieOverlayAnimation } from '@/lib/runGenieAnimation';

interface DesktopWindowProps {
  win: DesktopWindowState;
  isTop: boolean;
  isMobile: boolean;
  viewportWidth: number;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, width: number, height: number) => void;
  onToggleMaximize: (id: string) => void;
  children: React.ReactNode;
}

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  win,
  isTop,
  isMobile,
  viewportWidth,
  onFocus,
  onClose,
  onMinimize,
  onMove,
  onResize,
  onToggleMaximize,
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
  const [closing, setClosing] = useState(false);
  const [skipFadeIn, setSkipFadeIn] = useState(false);
  const hasLaunchedRef = useRef(false);
  const launchAnimRef = useRef<Animation | null>(null);
  const closeAnimRef = useRef<Animation | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const dragDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const resizeRafRef = useRef<number | null>(null);
  const resizeDeltaRef = useRef<{ dw: number; dh: number }>({ dw: 0, dh: 0 });

  // Detect un-minimize synchronously during render so the raw window never flashes for 1 frame
  const justRestored = prevMinimizedRef.current && !win.minimized;
  const genieZIndex = isMobile ? 75 : 59;
  const isMobileRef = useRef(isMobile);
  const viewportWidthRef = useRef(viewportWidth);
  const genieZIndexRef = useRef(genieZIndex);
  isMobileRef.current = isMobile;
  viewportWidthRef.current = viewportWidth;
  genieZIndexRef.current = genieZIndex;

  useEffect(() => {
    const cancelInFlight = () => {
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
      launchAnimRef.current?.cancel();
      closeAnimRef.current?.cancel();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
      }
      if (resizeRafRef.current !== null) {
        cancelAnimationFrame(resizeRafRef.current);
      }
    };
  }, []);

  // Initial window open animation:
  // - Mobile & tablet (< 1024px): use real Genie overlay from the tapped icon / dock tile
  // - Desktop (>= 1024px): authentic macOS spring launch from launch origin
  useLayoutEffect(() => {
    if (hasLaunchedRef.current || win.minimized || justRestored) return;
    hasLaunchedRef.current = true;
    const el = windowRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    setSkipFadeIn(true);
    const rect = el.getBoundingClientRect();
    const useGenieForOpen = isMobileRef.current || viewportWidthRef.current < 1024;

    if (useGenieForOpen && rect.width > 0 && rect.height > 0) {
      const origin = win.launchOrigin;
      const targetRect: GenieRect =
        origin && origin.width > 0 && origin.height > 0
          ? {
              left: origin.left,
              top: origin.top,
              width: origin.width,
              height: origin.height,
            }
          : resolveGenieTargetRect(win.id, win.kind);

      lastTargetRectRef.current = targetRect;
      setAnimating(true);
      let active = true;
      let completed = false;
      cancelGenieRef.current?.();
      const cancel = startGenieOverlayAnimation({
        sourceEl: el,
        sourceRectOverride: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        targetRect,
        direction: 'restore',
        zIndex: genieZIndexRef.current,
        onComplete: () => {
          if (!active) return;
          completed = true;
          if (cancelGenieRef.current === cancel) cancelGenieRef.current = null;
          flushSync(() => {
            setAnimating(false);
          });
        },
      });
      cancelGenieRef.current = cancel;
      return () => {
        active = false;
        cancel();
        if (cancelGenieRef.current === cancel) cancelGenieRef.current = null;
        if (!completed) {
          hasLaunchedRef.current = false;
          setAnimating(false);
        }
      };
    }

    if (typeof el.animate !== 'function') return;
    const origin = win.launchOrigin;

    let fromTransform = 'translate3d(0, 14px, 0) scale(0.92)';
    if (origin && rect.width > 0 && rect.height > 0) {
      const originCX = origin.left + origin.width / 2;
      const originCY = origin.top + origin.height / 2;
      const winCX = rect.left + rect.width / 2;
      const winCY = rect.top + rect.height / 2;
      const dx = originCX - winCX;
      const dy = originCY - winCY;
      const scaleStart = Math.max(
        0.14,
        Math.min(0.32, Math.max(origin.width / rect.width, origin.height / rect.height) * 1.15)
      );
      fromTransform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scaleStart.toFixed(3)})`;
    }

    el.style.willChange = 'transform, opacity';
    const anim = el.animate(
      [
        {
          transform: fromTransform,
          opacity: origin ? 0.35 : 0,
          offset: 0,
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1.012)',
          opacity: 1,
          offset: 0.72,
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1)',
          opacity: 1,
          offset: 1,
        },
      ],
      {
        duration: origin ? 320 : 250,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
    launchAnimRef.current = anim;
    anim.onfinish = () => {
      el.style.willChange = '';
      if (launchAnimRef.current === anim) launchAnimRef.current = null;
    };
    anim.oncancel = () => {
      el.style.willChange = '';
    };
  }, [win.minimized, win.launchOrigin, win.id, win.kind, justRestored]);

  // Run reverse curved Genie animation synchronously before paint when restoring from the dock
  useLayoutEffect(() => {
    const wasMinimized = prevMinimizedRef.current;
    prevMinimizedRef.current = win.minimized;

    if (wasMinimized && !win.minimized) {
      const el = windowRef.current;
      if (!el) return;

      cancelGenieRef.current?.();
      setSkipFadeIn(true);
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
  }, [win.minimized, win.id, win.kind, genieZIndex]);

  const handleMinimizeClick = useCallback(() => {
    const el = windowRef.current;
    if (!el || animating || closing) return;

    const targetRect = resolveGenieTargetRect(win.id, win.kind);
    lastTargetRectRef.current = targetRect;

    cancelGenieRef.current?.();
    setSkipFadeIn(true);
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
  }, [animating, closing, genieZIndex, onMinimize, win.id, win.kind]);

  const handleCloseClick = useCallback(() => {
    if (closing || animating) return;
    const el = windowRef.current;
    if (
      !el ||
      typeof el.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onClose(win.id);
      return;
    }

    setClosing(true);
    launchAnimRef.current?.cancel();
    el.style.willChange = 'transform, opacity';
    const anim = el.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
        { transform: 'translate3d(0, 8px, 0) scale(0.93)', opacity: 0 },
      ],
      {
        duration: 165,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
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
    closeTimerRef.current = window.setTimeout(finish, 230);
  }, [animating, closing, onClose, win.id]);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.maximized || e.button !== 0 || animating || closing) return;
    if ((e.target as HTMLElement).closest('button')) return;
    launchAnimRef.current?.cancel();
    onFocus(win.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragDeltaRef.current = { dx: 0, dy: 0 };
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
    if (windowRef.current) {
      windowRef.current.style.willChange = 'transform';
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
        if (!el) return;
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
    if (windowRef.current) {
      windowRef.current.style.transform = '';
      windowRef.current.style.willChange = '';
    }
    setDragging(false);
    if (finalDx !== 0 || finalDy !== 0) {
      onMove(win.id, state.originX + finalDx, state.originY + finalDy);
    }
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.maximized || e.button !== 0 || animating || closing) return;
    e.stopPropagation();
    launchAnimRef.current?.cancel();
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
        const nextH = Math.max(280, Math.min(window.innerHeight - 110, state.originH + dh));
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
  const basePositionStyle: React.CSSProperties = isMobile
    ? {
        zIndex: Math.min(72, Math.max(30, win.zIndex + 10)),
      }
    : win.maximized
    ? {
        left: 20,
        top: 24,
        width: 'calc(100vw - 40px)',
        height: 'calc(100dvh - 118px)',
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
    ...(isHidden ? { display: 'none' } : null),
    ...(hideLiveWindow ? { visibility: 'hidden', pointerEvents: 'none' } : null),
  };

  return (
    <div
      ref={windowRef}
      role={isHidden ? undefined : 'dialog'}
      aria-label={isHidden ? undefined : win.title}
      aria-modal={isHidden ? undefined : isMobile}
      aria-hidden={isHidden ? true : undefined}
      onMouseDown={() => {
        if (!hideLiveWindow && !win.minimized) onFocus(win.id);
      }}
      style={desktopStyle}
      className={`${skipFadeIn || hideLiveWindow ? '' : 'animate-fadeIn'} flex flex-col overflow-hidden bg-white/95 backdrop-blur-2xl backdrop-saturate-[1.5] border border-black/10 ${
        dragging || resizing || hideLiveWindow
          ? 'transition-none'
          : 'transition-[left,top,width,height,box-shadow,opacity] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
      } ${
        isMobile
          ? 'fixed inset-x-2 top-5 bottom-[78px] rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.28)]'
          : `fixed rounded-xl ${
              isTop
                ? 'shadow-[0_30px_80px_rgba(0,0,0,0.24),0_2px_8px_rgba(0,0,0,0.08)] ring-1 ring-black/6'
                : 'shadow-[0_14px_36px_rgba(0,0,0,0.14)] opacity-[0.97]'
            }`
      }`}
    >
      {/* Title bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onDoubleClick={() => {
          if (!isMobile) onToggleMaximize(win.id);
        }}
        className={`shrink-0 h-11 px-4 flex items-center justify-between border-b border-black/8 bg-[#F8F8F7]/92 select-none ${
          !isMobile && !win.maximized ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        {/* macOS traffic light buttons: Close (Red), Minimize (Yellow), Maximize (Green) */}
        <div className="flex items-center gap-2 group/lights">
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label={`Close ${win.title}`}
            className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] hover:bg-[#E0443E] active:scale-90 active:brightness-90 border border-black/12 flex items-center justify-center transition-[background-color,transform,filter] duration-100"
          >
            <X
              className="w-2 h-2 text-[#4C0002] opacity-0 group-hover/lights:opacity-100 transition-opacity"
              strokeWidth={2.8}
            />
          </button>
          <button
            type="button"
            onClick={handleMinimizeClick}
            aria-label={`Minimize ${win.title}`}
            className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E] hover:bg-[#E0A11B] active:scale-90 active:brightness-90 border border-black/12 flex items-center justify-center transition-[background-color,transform,filter] duration-100"
          >
            <Minus
              className="w-2.5 h-2.5 text-[#7A4B00] opacity-0 group-hover/lights:opacity-100 transition-opacity"
              strokeWidth={2.8}
            />
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={() => onToggleMaximize(win.id)}
              aria-label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
              className="w-3.5 h-3.5 rounded-full bg-[#28C840] hover:bg-[#1AAB29] active:scale-90 active:brightness-90 border border-black/12 flex items-center justify-center transition-[background-color,transform,filter] duration-100"
            >
              {win.maximized ? (
                <Minimize2
                  className="w-2 h-2 text-[#004D0D] opacity-0 group-hover/lights:opacity-100 transition-opacity"
                  strokeWidth={2.5}
                />
              ) : (
                <Maximize2
                  className="w-2 h-2 text-[#004D0D] opacity-0 group-hover/lights:opacity-100 transition-opacity"
                  strokeWidth={2.5}
                />
              )}
            </button>
          )}
        </div>

        <h2 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#111111] truncate px-3">
          {win.title}
        </h2>

        <div className="flex items-center justify-end w-12">
          {isMobile && (
            <button
              type="button"
              onClick={handleCloseClick}
              aria-label={`Dismiss ${win.title}`}
              className="p-1 text-zinc-600 active:scale-90 transition-transform"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Body */}
      <div
        data-window-scroll-body="true"
        className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7 text-[#111111]"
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
