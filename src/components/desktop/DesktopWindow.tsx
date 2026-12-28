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
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onToggleMaximize: (id: string) => void;
  children: React.ReactNode;
}

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  win,
  isTop,
  isMobile,
  onFocus,
  onClose,
  onMinimize,
  onMove,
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

  const [dragging, setDragging] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [skipFadeIn, setSkipFadeIn] = useState(false);

  // Detect un-minimize synchronously during render so the raw window never flashes for 1 frame
  const justRestored = prevMinimizedRef.current && !win.minimized;

  useEffect(() => {
    return () => {
      cancelGenieRef.current?.();
      cancelGenieRef.current = null;
    };
  }, []);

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
      const targetRect =
        lastTargetRectRef.current ?? resolveGenieTargetRect(win.id, win.kind);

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
        onComplete: () => {
          cancelGenieRef.current = null;
          flushSync(() => {
            setAnimating(false);
          });
        },
      });
    }
  }, [win.minimized, win.id, win.kind]);

  const handleMinimizeClick = useCallback(() => {
    const el = windowRef.current;
    if (!el || animating) return;

    const targetRect = resolveGenieTargetRect(win.id, win.kind);
    lastTargetRectRef.current = targetRect;

    cancelGenieRef.current?.();
    setSkipFadeIn(true);
    setAnimating(true);

    cancelGenieRef.current = startGenieOverlayAnimation({
      sourceEl: el,
      targetRect,
      direction: 'minimize',
      onComplete: () => {
        cancelGenieRef.current = null;
        flushSync(() => {
          setAnimating(false);
          onMinimize(win.id);
        });
      },
    });
  }, [animating, onMinimize, win.id, win.kind]);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.maximized || e.button !== 0 || animating) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus(win.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
    setDragging(true);
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    onMove(
      win.id,
      state.originX + (e.clientX - state.startX),
      state.originY + (e.clientY - state.startY)
    );
  };

  const handleTitlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore release failure
    }
    dragRef.current = null;
    setDragging(false);
  };

  const hideLiveWindow = animating || justRestored;
  const isHidden = win.minimized && !animating;

  const basePositionStyle: React.CSSProperties = isMobile
    ? {
        zIndex: win.zIndex + 20,
      }
    : win.maximized
    ? {
        left: 20,
        top: 52,
        width: 'calc(100vw - 40px)',
        height: 'calc(100dvh - 146px)',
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
      className={`${skipFadeIn || hideLiveWindow ? '' : 'animate-fadeIn'} flex flex-col overflow-hidden bg-white/95 backdrop-blur-2xl border border-black/10 transition-shadow duration-150 ${
        isMobile
          ? 'fixed inset-x-2 top-6 bottom-[82px] rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.28)]'
          : `fixed rounded-xl ${
              isTop
                ? 'shadow-[0_30px_76px_rgba(0,0,0,0.24)] ring-1 ring-black/5'
                : 'shadow-[0_14px_36px_rgba(0,0,0,0.14)] opacity-[0.98]'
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
            onClick={() => onClose(win.id)}
            aria-label={`Close ${win.title}`}
            className="w-3.5 h-3.5 rounded-full bg-[#FF5F57] hover:bg-[#E0443E] border border-black/12 flex items-center justify-center transition-colors"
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
            className="w-3.5 h-3.5 rounded-full bg-[#FEBC2E] hover:bg-[#E0A11B] border border-black/12 flex items-center justify-center transition-colors"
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
              className="w-3.5 h-3.5 rounded-full bg-[#28C840] hover:bg-[#1AAB29] border border-black/12 flex items-center justify-center transition-colors"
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
              onClick={() => onClose(win.id)}
              aria-label={`Dismiss ${win.title}`}
              className="p-1 text-zinc-600"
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
    </div>
  );
};


