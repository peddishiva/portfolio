'use client';

import React, { useRef, useState } from 'react';
import {
  getMobileIconLabel,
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
  stackZIndex?: number;
  active: boolean;
  selected?: boolean;
  accentColor?: string;
  iconSize?: number;
  viewportWidth?: number;
  mode: 'desktop' | 'mobile';
  href?: string;
  entranceDelayMs?: number;
  onSelect?: (id: string) => void;
  onBringToFront?: (id: string) => void;
  onOpen: (item: DesktopItem, originRect?: LaunchOriginRect) => void;
  onMove: (id: string, nextPos: DesktopPosition) => void;
}

const SHAPE_IMAGE_PX: Record<DesktopItem['shape'], { w: number; h: number }> = {
  square: { w: 60, h: 60 },
  wide: { w: 106, h: 58 },
  portrait: { w: 60, h: 78 },
};

const HOVER_SCALE_SQUARE = 70 / 60; // Grows 60px square to exact 70px on hover

export const DesktopIcon: React.FC<DesktopIconProps> = ({
  item,
  position,
  stackZIndex = 12,
  active,
  selected = false,
  accentColor = DEFAULT_ACCENT_COLOR,
  iconSize = DEFAULT_HOME_ICON_SIZE,
  viewportWidth = 390,
  mode,
  href,
  entranceDelayMs = 0,
  onSelect,
  onBringToFront,
  onOpen,
  onMove,
}) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const dragDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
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
    onBringToFront?.(item.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragDeltaRef.current = { dx: 0, dy: 0 };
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
      if (rootRef.current) {
        rootRef.current.style.willChange = 'transform';
      }
    }
    if (state.dragging) {
      dragDeltaRef.current = {
        dx: e.clientX - state.startX,
        dy: e.clientY - state.startY,
      };
      if (dragRafRef.current === null) {
        dragRafRef.current = requestAnimationFrame(() => {
          dragRafRef.current = null;
          const el = rootRef.current;
          if (!el) return;
          const { dx, dy } = dragDeltaRef.current;
          el.style.transform = `translate3d(calc(-50% + ${dx}px), calc(-50% + ${dy}px), 0) scale(1.06)`;
        });
      }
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
    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    const wasDragging = state.dragging;
    const finalDx = e.clientX - state.startX;
    const finalDy = e.clientY - state.startY;
    dragState.current = null;
    dragDeltaRef.current = { dx: 0, dy: 0 };

    if (rootRef.current) {
      rootRef.current.style.transform = 'translate(-50%, -50%)';
      rootRef.current.style.willChange = '';
    }
    setIsDragging(false);

    if (wasDragging) {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      onMove(item.id, {
        x: state.originX + (finalDx / vw) * 100,
        y: state.originY + (finalDy / vh) * 100,
      });
      onBringToFront?.(item.id);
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
    if (!href) {
      // Clear hover/focus/selection immediately when opening a window so the icon never stays highlighted
      setIsHovered(false);
      setIsFocused(false);
      if (e.detail > 0) {
        e.currentTarget.blur();
      }
      onBringToFront?.(item.id);
      onOpen(item, getOriginRect(e.currentTarget));
      return;
    }
    onSelect?.(item.id);
    onBringToFront?.(item.id);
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
      setIsHovered(false);
      setIsFocused(false);
      onBringToFront?.(item.id);
      onOpen(item, getOriginRect(e.currentTarget));
    }
  };

  const showHighlight = selected || isFocused || (mode === 'desktop' && isHovered);
  const useCustomImage = Boolean(item.imageUrl && !imageFailed);
  const isMagHovered = mode === 'desktop' && isHovered && !isDragging;

  const sharedStyle: React.CSSProperties =
    mode === 'desktop'
      ? {
          left: `${position.x}%`,
          top: `${position.y}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: isDragging ? 38 : isHovered || isFocused ? 35 : stackZIndex,
          animationDelay: entranceDelayMs ? `${entranceDelayMs}ms` : undefined,
        }
      : {
          animationDelay: entranceDelayMs ? `${entranceDelayMs}ms` : undefined,
        };

  const sharedClassName = `group outline-none rounded-[8px] ${
    mode === 'desktop'
      ? `absolute mac-icon-arrive touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`
      : 'relative w-full min-h-[44px] px-0.5 min-[360px]:px-1 py-1 mac-icon-arrive-mobile active:scale-[0.94] touch-manipulation flex flex-col items-center'
  }`;

  const ariaLabel = `Open ${item.label}${item.subtitle ? ` — ${item.subtitle}` : ''}`;

  const isMobileMode = mode === 'mobile';
  const baseW = SHAPE_IMAGE_PX[item.shape].w;
  const baseH = SHAPE_IMAGE_PX[item.shape].h;
  const mobileStageH = viewportWidth < 360 ? 60 : 68;
  const mobileMaxW = viewportWidth < 360 ? 78 : viewportWidth < 400 ? 92 : 102;
  const effectiveSize = isMobileMode ? Math.min(iconSize, 67) : iconSize;
  const rawScale = Number((effectiveSize / DEFAULT_HOME_ICON_SIZE).toFixed(4));
  const iconScale = isMobileMode
    ? Number(
        Math.min(rawScale, mobileMaxW / baseW, mobileStageH / baseH).toFixed(4)
      )
    : rawScale;
  const scaledW = Math.round(baseW * iconScale);
  const scaledH = Math.round(baseH * iconScale);
  const expandX = Math.round((scaledW * (HOVER_SCALE_SQUARE - 1)) / 2);
  const expandY = Math.round((scaledH * (HOVER_SCALE_SQUARE - 1)) / 2);
  const haloInsetX = isMagHovered ? -(10 + expandX) : -10;
  const haloInsetY = isMagHovered ? -(10 + expandY) : -10;
  const displayLabel = isMobileMode ? getMobileIconLabel(item) : item.label;

  const labelStyle: React.CSSProperties = isMobileMode
    ? {
        ...(showHighlight
          ? {
              backgroundColor: accentColor,
              color: '#FFFFFF',
              textShadow: 'none',
            }
          : {
              color: '#111111',
              textShadow: '0 1px 0 rgba(255, 255, 255, 0.72), 0 0 6px rgba(255, 255, 255, 0.85)',
            }),
      }
    : {
        transform: isMagHovered
          ? `translate3d(0, ${expandY + 6}px, 0)`
          : showHighlight
          ? 'translate3d(0, 6px, 0)'
          : 'translate3d(0, 0, 0)',
        ...(showHighlight
          ? {
              backgroundColor: accentColor,
              color: '#FFFFFF',
              textShadow: 'none',
            }
          : {
              color: '#FFFEFC',
              textShadow: '1px 1px 2px rgba(0, 0, 0, 0.85), 0 0 4px rgba(0, 0, 0, 0.45)',
            }),
      };

  const innerContent = isMobileMode ? (
    <div
      data-icon-mag="true"
      className="flex flex-col items-center w-full gap-2"
    >
      {/* Equal-height mobile image stage preserving each item's exact aspect ratio */}
      <div
        data-icon-stage="true"
        style={{ height: `${mobileStageH}px` }}
        className="relative w-full flex items-center justify-center shrink-0"
      >
        <div
          className={`relative ${selected ? 'mac-icon-selected-pop' : ''}`}
          style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
        >
          <span
            aria-hidden="true"
            data-icon-halo="true"
            style={{
              top: '-5px',
              right: '-5px',
              bottom: '-5px',
              left: '-5px',
              backgroundColor: showHighlight ? 'rgba(0, 0, 0, 0.14)' : 'transparent',
            }}
            className="pointer-events-none absolute rounded-[5px] transition-colors duration-150"
          />
          <div
            data-icon-artwork="true"
            className="relative z-10 w-full h-full rounded-[3px] overflow-hidden origin-center"
          >
            {useCustomImage ? (
              <img
                src={item.imageUrl}
                alt=""
                draggable={false}
                onError={() => setImageFailed(true)}
                style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
                className="object-contain rounded-[3px] block"
              />
            ) : (
              <DesktopIconArtwork variant={item.artwork} shape={item.shape} scale={iconScale} />
            )}
          </div>
        </div>
      </div>

      <span
        data-icon-label="true"
        style={labelStyle}
        className="relative z-10 max-w-full min-h-[2.4em] line-clamp-2 px-[3px] min-[360px]:px-[5px] py-[2px] rounded-[4px] text-center font-sans text-[9.5px] min-[360px]:text-[10.5px] leading-[1.2] font-bold tracking-[0.005em] uppercase break-normal transition-[background-color,color] duration-150"
      >
        {displayLabel}
      </span>
    </div>
  ) : (
    <div
      data-icon-mag="true"
      className="flex flex-col items-center gap-[10px]"
    >
      <div
        className={`relative ${selected ? 'mac-icon-selected-pop' : ''}`}
        style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
      >
        {/* 10px translucent black hover/selection frame at 25% opacity (zero layout shift) */}
        <span
          aria-hidden="true"
          data-icon-halo="true"
          style={{
            top: `${haloInsetY}px`,
            right: `${haloInsetX}px`,
            bottom: `${haloInsetY}px`,
            left: `${haloInsetX}px`,
            backgroundColor: showHighlight
              ? 'rgba(0, 0, 0, 0.25)'
              : isDragging
              ? 'rgba(0, 0, 0, 0.14)'
              : 'transparent',
            boxShadow: isDragging ? '0 14px 28px rgba(0,0,0,0.22)' : 'none',
          }}
          className="pointer-events-none absolute rounded-[4px] transition-[top,right,bottom,left,background-color,box-shadow] duration-[190ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        />

        <div
          data-icon-artwork="true"
          style={{
            transform: isMagHovered ? `scale(${HOVER_SCALE_SQUARE.toFixed(4)})` : 'scale(1)',
          }}
          className="relative z-10 w-full h-full rounded-[2px] overflow-hidden origin-center will-change-transform transition-transform duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-[0.96]"
        >
          {useCustomImage ? (
            <img
              src={item.imageUrl}
              alt=""
              draggable={false}
              onError={() => setImageFailed(true)}
              style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
              className="object-cover rounded-[2px] border border-black/10 bg-white block"
            />
          ) : (
            <DesktopIconArtwork variant={item.artwork} shape={item.shape} scale={iconScale} />
          )}
        </div>
      </div>

      <span
        data-icon-label="true"
        style={labelStyle}
        className="relative z-10 max-w-[144px] px-[5px] py-[1.5px] rounded-[3px] text-center font-sans text-[13px] leading-[1.2] font-bold tracking-normal uppercase transition-[transform,background-color,color] duration-[190ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {displayLabel}
      </span>
    </div>
  );

  const assignRef = (node: HTMLElement | null) => {
    rootRef.current = node;
  };

  const interactionProps = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'touch' && mode === 'desktop') setIsHovered(true);
    },
    onPointerLeave: () => setIsHovered(false),
    onMouseEnter: () => {
      if (mode === 'desktop') setIsHovered(true);
    },
    onMouseLeave: () => setIsHovered(false),
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      try {
        setIsFocused(e.currentTarget.matches(':focus-visible'));
      } catch {
        setIsFocused(false);
      }
    },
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
        ref={assignRef}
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
      ref={assignRef}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={selected}
      data-window-open={active ? 'true' : 'false'}
      {...interactionProps}
    >
      {innerContent}
    </button>
  );
};
