'use client';

import React, { useRef, useState } from 'react';
import { isDragDistanceExceeded, type DesktopItem, type DesktopPosition } from '@/lib/desktopLayout';
import { DesktopIconArtwork } from './DesktopIconArtwork';

interface DesktopIconProps {
  item: DesktopItem;
  position: DesktopPosition;
  active: boolean;
  mode: 'desktop' | 'mobile';
  onOpen: (item: DesktopItem) => void;
  onMove: (id: string, nextPos: DesktopPosition) => void;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  item,
  position,
  active,
  mode,
  onOpen,
  onMove,
}) => {
  const dragState = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    dragging: boolean;
  } | null>(null);
  const didDragRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (mode === 'mobile' || e.button !== 0) return;
    didDragRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: position.x,
      originY: position.y,
      dragging: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragState.current;
    if (!state || state.pointerId !== e.pointerId || mode !== 'desktop') return;

    if (!state.dragging && isDragDistanceExceeded(state.startX, state.startY, e.clientX, e.clientY, 5)) {
      state.dragging = true;
      didDragRef.current = true;
      setIsDragging(true);
    }
    if (state.dragging) {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      onMove(item.id, {
        x: state.originX + ((e.clientX - state.startX) / vw) * 100,
        y: state.originY + ((e.clientY - state.startY) / vh) * 100,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragState.current;
    if (!state || state.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }
    const wasDragging = state.dragging;
    dragState.current = null;
    setIsDragging(false);

    if (wasDragging) {
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    }
  };

  const handleClick = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    onOpen(item);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(item);
    }
  };

  // Pure frameless macOS Finder label: white over dark portrait areas, charcoal over white field
  const useLightInk = mode === 'desktop' && item.labelTone === 'light';

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      aria-label={`Open ${item.label}${item.subtitle ? ` — ${item.subtitle}` : ''}`}
      style={
        mode === 'desktop'
          ? {
              left: `${position.x}%`,
              top: `${position.y}%`,
              transform: isDragging
                ? 'translate(-50%, -50%) scale(1.09)'
                : 'translate(-50%, -50%)',
              zIndex: isDragging ? 35 : active ? 22 : 12,
            }
          : undefined
      }
      className={`group flex flex-col items-center gap-[5px] outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-[3px] transition-transform duration-150 ease-out touch-none ${
        mode === 'desktop'
          ? 'absolute cursor-pointer hover:scale-[1.07] active:scale-[1.02]'
          : 'relative p-1 active:scale-95'
      }`}
    >
      <div
        className={`rounded-[2px] transition-shadow duration-150 ${
          isDragging
            ? 'shadow-[0_18px_34px_rgba(0,0,0,0.28)]'
            : active
            ? 'ring-1 ring-[#2563EB] shadow-[0_8px_20px_rgba(37,99,235,0.22)]'
            : 'group-hover:shadow-[0_10px_24px_rgba(0,0,0,0.22)]'
        }`}
      >
        <DesktopIconArtwork variant={item.artwork} shape={item.shape} />
      </div>

      <span
        style={
          useLightInk
            ? { textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.55)' }
            : { textShadow: '0 1px 4px rgba(255,255,255,0.95), 0 0 8px rgba(255,255,255,0.9)' }
        }
        className={`max-w-[112px] text-center font-sans text-[10px] leading-[1.15] font-semibold tracking-[0.02em] uppercase transition-colors ${
          useLightInk
            ? 'text-white'
            : 'text-[#18181B]'
        } ${
          active
            ? 'px-1 rounded-[2px] bg-[#2563EB] text-white'
            : ''
        }`}
      >
        {item.label}
      </span>
    </button>
  );
};
