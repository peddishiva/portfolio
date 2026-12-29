'use client';

import React, { useRef, useState } from 'react';
import {
  isDragDistanceExceeded,
  type DesktopItem,
  type DesktopPosition,
  type LaunchOriginRect,
} from '@/lib/desktopLayout';
import { DEFAULT_ACCENT_COLOR, DEFAULT_HOME_ICON_SIZE } from '@/lib/siteSettings';
import { DesktopIconArtwork } from './DesktopIconArtwork';

interface DesktopIconProps {
  item: DesktopItem;
  position: DesktopPosition;
  active: boolean;
  selected?: boolean;
  accentColor?: string;
  iconSize?: number;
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

const SHAPE_IMAGE_PX: Record<DesktopItem['shape'], { w: number; h: number }> = {
  square: { w: 76, h: 76 },
  wide: { w: 96, h: 64 },
  portrait: { w: 68, h: 88 },
};

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  item,
  position,
  active,
  selected = false,
  accentColor = DEFAULT_ACCENT_COLOR,
  iconSize = DEFAULT_HOME_ICON_SIZE,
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
            : 'translate(-50%, -50%)',
          zIndex: isDragging ? 35 : isHovered ? 32 : selected ? 25 : active ? 22 : 12,
          animationDelay: entranceDelayMs ? `${entranceDelayMs}ms` : undefined,
        }
      : {
          animationDelay: entranceDelayMs ? `${entranceDelayMs}ms` : undefined,
        };

  const sharedClassName = `group outline-none rounded-[6px] ${
    mode === 'desktop'
      ? 'absolute cursor-pointer mac-icon-arrive touch-none'
      : 'relative p-1 mac-icon-arrive-mobile active:scale-[0.93] touch-manipulation'
  }`;

  const ariaLabel = `Open ${item.label}${item.subtitle ? ` — ${item.subtitle}` : ''}`;

  // Authentic macOS Finder / bychudy.com selection frame (negative margin guarantees zero layout shift)
  const haloStyle: React.CSSProperties | undefined = showHighlight
    ? {
        backgroundColor: useLightInk ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.14)',
        boxShadow: useLightInk
          ? 'inset 0 0 0 1px rgba(255,255,255,0.34)'
          : 'inset 0 0 0 1px rgba(0,0,0,0.09)',
      }
    : isDragging
    ? {
        backgroundColor: useLightInk ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.09)',
        boxShadow: '0 14px 28px rgba(0,0,0,0.22)',
      }
    : undefined;

  const isMagHovered = mode === 'desktop' && isHovered && !isDragging;

  const labelStyle: React.CSSProperties = {
    transform: showHighlight ? 'translate3d(0, 5px, 0)' : 'translate3d(0, 0, 0)',
    ...(showSolidPill
      ? {
          backgroundColor: accentColor,
          color: '#FFFFFF',
          textShadow: 'none',
        }
      : useLightInk
      ? {
          color: '#FFFFFF',
          textShadow: '0 1px 4px rgba(0,0,0,0.92), 0 0 8px rgba(0,0,0,0.58)',
        }
      : {
          color: '#18181B',
          textShadow: '0 1px 4px rgba(255,255,255,0.96), 0 0 8px rgba(255,255,255,0.9)',
        }),
  };

  const effectiveSize = mode === 'mobile' ? Math.min(iconSize, 67) : iconSize;
  const iconScale = Number((effectiveSize / DEFAULT_HOME_ICON_SIZE).toFixed(4));
  const customImageStyle =
    iconScale === 1
      ? undefined
      : {
          width: `${Math.round(SHAPE_IMAGE_PX[item.shape].w * iconScale)}px`,
          height: `${Math.round(SHAPE_IMAGE_PX[item.shape].h * iconScale)}px`,
        };

  const innerContent = (
    <div
      data-icon-mag="true"
      className="flex flex-col items-center gap-[8px]"
    >
      <div
        data-icon-halo="true"
        style={haloStyle}
        className={`relative p-[10px] -m-[10px] rounded-[4px] transition-[background-color,box-shadow,transform] duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          selected ? 'mac-icon-selected-pop' : ''
        }`}
      >
        <div
          data-icon-artwork="true"
          style={{
            transform: isMagHovered ? 'scale(1.15)' : 'scale(1)',
          }}
          className="rounded-[2px] overflow-hidden origin-center will-change-transform transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-[0.96]"
        >
          {useCustomImage ? (
            <img
              src={item.imageUrl}
              alt=""
              draggable={false}
              onError={() => setImageFailed(true)}
              style={customImageStyle}
              className={`${iconScale === 1 ? SHAPE_IMAGE_DIMENSIONS[item.shape] : ''} object-cover rounded-[2px] border border-black/10 bg-white`}
            />
          ) : (
            <DesktopIconArtwork variant={item.artwork} shape={item.shape} scale={iconScale} />
          )}
        </div>
      </div>

      <span
        data-icon-label="true"
        style={labelStyle}
        className="relative z-10 max-w-[122px] px-[6px] py-[2px] rounded-[3px] text-center font-sans text-[10px] leading-[1.2] font-semibold tracking-[0.02em] uppercase transition-[transform,background-color,color] duration-[190ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {item.label}
      </span>
    </div>
  );

  const interactionProps = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'touch' && mode === 'desktop') setIsHovered(true);
    },
    onPointerLeave: () => setIsHovered(false),
    onMouseEnter: () => {
      if (mode === 'desktop') setIsHovered(true);
    },
    onMouseLeave: () => setIsHovered(false),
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
        aria-label={item.kind === 'contact' && !item.isCustom ? `${ariaLabel} in Outlook` : ariaLabel}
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
