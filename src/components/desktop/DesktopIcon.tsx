'use client';

import React, { useRef, useState } from 'react';
import {
  isDragDistanceExceeded,
  type DesktopItem,
  type DesktopPosition,
  type LaunchOriginRect,
} from '@/lib/desktopLayout';
import { DEFAULT_ACCENT_COLOR } from '@/lib/siteSettings';
import { DesktopIconArtwork } from './DesktopIconArtwork';

interface DesktopIconProps {
  item: DesktopItem;
  position: DesktopPosition;
  active: boolean;
  selected?: boolean;
  accentColor?: string;
  mode: 'desktop' | 'mobile';
  href?: string;
  entranceDelayMs?: number;
  onSelect?: (id: string) => void;
  onOpen: (item: DesktopItem, originRect?: LaunchOriginRect) => void;
  onMove: (id: string, nextPos: DesktopPosition) => void;
}

const SHAPE_IMAGE_DIMENSIONS: Record<DesktopItem['shape'], string> = {
  square: 'w-[76px] h-[76px]',
  wide: 'w-[96px] h-[64px]',
  portrait: 'w-[68px] h-[88px]',
};

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  item,
  position,
  active,
  selected = false,
  accentColor = DEFAULT_ACCENT_COLOR,
  mode,
  href,
  entranceDelayMs = 0,
  onSelect,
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
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (mode === 'mobile' || e.button !== 0) return;
    didDragRef.current = false;
    onSelect?.(item.id);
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

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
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

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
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

  const getOriginRect = (el: HTMLElement): LaunchOriginRect => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (didDragRef.current) {
      e.preventDefault();
      didDragRef.current = false;
      return;
    }
    onSelect?.(item.id);
    if (!href) {
      onOpen(item, getOriginRect(e.currentTarget));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (href) {
      if (e.key === ' ') {
        e.preventDefault();
        e.currentTarget.click();
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(item.id);
      onOpen(item, getOriginRect(e.currentTarget));
    }
  };

  const useLightInk = mode === 'desktop' && item.labelTone === 'light';
  const showHighlight = selected || active || isFocused || (mode === 'desktop' && isHovered);
  const showSolidPill = selected || active || isFocused || (mode === 'desktop' && isHovered);
  const useCustomImage = Boolean(item.imageUrl && !imageFailed);

  const sharedStyle: React.CSSProperties =
    mode === 'desktop'
      ? {
          left: `${position.x}%`,
          top: `${position.y}%`,
          transform: isDragging
            ? 'translate(-50%, -50%) scale(1.07)'
            : isHovered && !isDragging
            ? 'translate(-50%, -50%) scale(1.035)'
            : 'translate(-50%, -50%) scale(1)',
          zIndex: isDragging ? 35 : isHovered ? 28 : selected ? 25 : active ? 22 : 12,
          animationDelay: entranceDelayMs ? `${entranceDelayMs}ms` : undefined,
        }
      : {
          animationDelay: entranceDelayMs ? `${entranceDelayMs}ms` : undefined,
        };

  const sharedClassName = `group flex flex-col items-center gap-[7px] outline-none rounded-[6px] transition-[transform,filter] duration-[190ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
    mode === 'desktop'
      ? 'absolute cursor-pointer mac-icon-arrive touch-none active:scale-[0.96]'
      : 'relative p-1 mac-icon-arrive-mobile active:scale-[0.93] touch-manipulation'
  }`;

  const ariaLabel = `Open ${item.label}${item.subtitle ? ` — ${item.subtitle}` : ''}`;

  // Authentic macOS Finder / bychudy.com selection halo (negative margin guarantees zero layout shift)
  const haloStyle: React.CSSProperties | undefined = showHighlight
    ? {
        backgroundColor: useLightInk ? 'rgba(255, 255, 255, 0.22)' : 'rgba(17, 17, 17, 0.08)',
        boxShadow: useLightInk
          ? 'inset 0 0 0 1px rgba(255,255,255,0.42), 0 10px 26px rgba(0,0,0,0.22)'
          : 'inset 0 0 0 1px rgba(17,17,17,0.14), 0 10px 24px rgba(0,0,0,0.12)',
      }
    : isDragging
    ? {
        backgroundColor: useLightInk ? 'rgba(255,255,255,0.16)' : 'rgba(17,17,17,0.06)',
        boxShadow: '0 18px 34px rgba(0,0,0,0.26)',
      }
    : undefined;

  const labelStyle: React.CSSProperties = showSolidPill
    ? {
        backgroundColor: accentColor,
        color: '#FFFFFF',
        textShadow: 'none',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
      }
    : useLightInk
    ? {
        color: '#FFFFFF',
        textShadow: '0 1px 4px rgba(0,0,0,0.92), 0 0 8px rgba(0,0,0,0.58)',
      }
    : {
        color: '#18181B',
        textShadow: '0 1px 4px rgba(255,255,255,0.96), 0 0 8px rgba(255,255,255,0.9)',
      };

  const innerContent = (
    <>
      <div
        data-icon-halo="true"
        style={haloStyle}
        className={`relative p-[5px] -m-[5px] rounded-[7px] transition-[background-color,box-shadow,transform] duration-[170ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          selected ? 'mac-icon-selected-pop' : ''
        }`}
      >
        <div className="rounded-[2px] overflow-hidden">
          {useCustomImage ? (
            <img
              src={item.imageUrl}
              alt=""
              draggable={false}
              onError={() => setImageFailed(true)}
              className={`${SHAPE_IMAGE_DIMENSIONS[item.shape]} object-cover rounded-[3px] border border-black/10 bg-white`}
            />
          ) : (
            <DesktopIconArtwork variant={item.artwork} shape={item.shape} />
          )}
        </div>
      </div>

      <span
        data-icon-label="true"
        style={labelStyle}
        className="max-w-[118px] px-[6px] py-[1.5px] rounded-[4px] text-center font-sans text-[10px] leading-[1.2] font-semibold tracking-[0.02em] uppercase transition-[background-color,color,box-shadow] duration-[140ms] ease-out"
      >
        {item.label}
      </span>
    </>
  );

  const interactionProps = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && mode === 'desktop') setIsHovered(true);
    },
    onPointerLeave: () => setIsHovered(false),
    onFocus: () => setIsFocused(true),
    onBlur: () => setIsFocused(false),
    onClick: handleClick,
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerUp,
    onKeyDown: handleKeyDown,
    'data-desktop-icon-id': item.id,
    'data-selected': selected ? 'true' : 'false',
    style: sharedStyle,
    className: sharedClassName,
  };

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        aria-label={`${ariaLabel} in Outlook`}
        {...interactionProps}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={selected || active}
      {...interactionProps}
    >
      {innerContent}
    </button>
  );
};
