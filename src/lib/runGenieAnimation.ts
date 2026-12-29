import {
  computeGenieShadowPath,
  computeGenieStripGeometry,
  type GenieRect,
} from './genieMath';

export interface GenieAnimationOptions {
  sourceEl: HTMLElement;
  targetRect: GenieRect;
  direction: 'minimize' | 'restore';
  /** Duration in ms (620ms minimize, 520ms restore for silky, authentic MacBook Genie feel). */
  durationMs?: number;
  sliceCount?: number;
  /** Optional explicit snapshot rect if sourceEl is hidden right before restore. */
  sourceRectOverride?: GenieRect;
  /** Optional z-index for the overlay container (defaults to 59 so desktop slips behind dock). */
  zIndex?: number;
  onComplete: () => void;
}

function getViewportSize(): { width: number; height: number } {
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  return {
    width: Math.max(1, Math.round(vv?.width ?? window.innerWidth)),
    height: Math.max(1, Math.round(vv?.height ?? window.innerHeight)),
  };
}

function readVisibleRect(el: Element | null): GenieRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) {
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }
  return null;
}

/**
 * Finds the best VISIBLE dock slot rectangle for a window minimize/restore animation.
 * Skips hidden mobile/desktop-only controls (e.g. Tidy Desktop on < 640px screens).
 */
export function resolveGenieTargetRect(winId: string, fallbackKind: string): GenieRect {
  const selectors = [
    `[data-dock-window="${winId}"]`,
    '[data-dock-minimize-target="true"]',
    `[data-dock-kind="${fallbackKind}"]`,
  ];

  for (const selector of selectors) {
    const matches = document.querySelectorAll(selector);
    for (const el of Array.from(matches)) {
      const rect = readVisibleRect(el);
      if (rect) return rect;
    }
  }

  const dock = document.querySelector('nav[aria-label="Portfolio Dock"]');
  const dockRect = readVisibleRect(dock);
  if (dockRect) {
    const slotSize = Math.min(40, Math.max(32, dockRect.height - 16));
    return {
      left: dockRect.left + Math.max(8, dockRect.width - slotSize - 12),
      top: dockRect.top + (dockRect.height - slotSize) / 2,
      width: slotSize,
      height: slotSize,
    };
  }

  const vp = getViewportSize();
  return {
    left: Math.round(vp.width * 0.7 - 20),
    top: vp.height - 58,
    width: 40,
    height: 40,
  };
}

/**
 * Plays a GPU-accelerated, pixel-continuous 28-strip projective `matrix3d` macOS Genie mesh.
 *
 * Every strip shares its exact bottom edge vertices `(l1, y1) -> (r1, y1)` with the next strip's
 * top edge vertices via an exact projective homography — zero stair-steps, zero sheared gaps,
 * zero duplicated text, zero `clip-path`, and zero layout reflows per frame.
 */
export function startGenieOverlayAnimation({
  sourceEl,
  targetRect,
  direction,
  durationMs = direction === 'minimize' ? 460 : 420,
  sliceCount = 24,
  sourceRectOverride,
  zIndex = 59,
  onComplete,
}: GenieAnimationOptions): () => void {
  const rect = sourceRectOverride ?? sourceEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    onComplete();
    return () => {};
  }

  const vp = getViewportSize();
  const winRect: GenieRect = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };

  const liveScrollEl = sourceEl.querySelector<HTMLElement>('[data-window-scroll-body="true"]');
  const savedScrollTop = liveScrollEl ? liveScrollEl.scrollTop : 0;

  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('data-genie-overlay', 'true');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.width = '100%';
  overlay.style.height = '100%';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = String(zIndex);
  overlay.style.overflow = 'hidden';
  overlay.style.contain = 'strict';

  // Blur-free feathered ambient shadow behind the strips (eliminates full-viewport
  // per-frame Gaussian blur recomputation that previously dragged frame rate down).
  const svgNS = 'http://www.w3.org/2000/svg';
  const shadowSvg = document.createElementNS(svgNS, 'svg');
  shadowSvg.setAttribute('width', '100%');
  shadowSvg.setAttribute('height', '100%');
  shadowSvg.setAttribute('viewBox', `0 0 ${vp.width} ${vp.height}`);
  shadowSvg.setAttribute('preserveAspectRatio', 'none');
  shadowSvg.style.position = 'fixed';
  shadowSvg.style.inset = '0';
  shadowSvg.style.width = '100%';
  shadowSvg.style.height = '100%';
  shadowSvg.style.pointerEvents = 'none';
  shadowSvg.style.transform = 'translate3d(0, 10px, 0)';

  const shadowOuterPath = document.createElementNS(svgNS, 'path');
  shadowOuterPath.setAttribute('fill', 'rgba(0, 0, 0, 0.055)');
  shadowOuterPath.setAttribute('stroke', 'rgba(0, 0, 0, 0.04)');
  shadowOuterPath.setAttribute('stroke-width', '20');
  shadowOuterPath.setAttribute('stroke-linejoin', 'round');
  shadowSvg.appendChild(shadowOuterPath);

  const shadowInnerPath = document.createElementNS(svgNS, 'path');
  shadowInnerPath.setAttribute('fill', 'rgba(0, 0, 0, 0.08)');
  shadowSvg.appendChild(shadowInnerPath);
  overlay.appendChild(shadowSvg);

  // Prepare lightweight base clone once, stripping expensive backdrop filters & transitions
  const baseClone = sourceEl.cloneNode(true) as HTMLElement;
  baseClone.removeAttribute('id');
  baseClone.removeAttribute('role');
  baseClone.removeAttribute('aria-label');
  baseClone.removeAttribute('aria-modal');
  baseClone.removeAttribute('aria-hidden');
  baseClone.removeAttribute('data-window-id');
  baseClone.removeAttribute('data-window-state');
  baseClone.querySelector('[data-window-resize-handle="true"]')?.remove();
  baseClone.querySelectorAll('img').forEach((img) => {
    img.loading = 'eager';
    img.decoding = 'sync';
  });
  baseClone.classList.remove(
    'animate-fadeIn',
    'backdrop-blur-2xl',
    'backdrop-saturate-[1.5]',
    'bg-white/95',
    'inset-x-2',
    'top-5',
    'top-6',
    'bottom-[78px]',
    'bottom-[82px]',
    'shadow-[0_30px_76px_rgba(0,0,0,0.24)]',
    'shadow-[0_30px_80px_rgba(0,0,0,0.24),0_2px_8px_rgba(0,0,0,0.08)]',
    'shadow-[0_14px_36px_rgba(0,0,0,0.14)]',
    'shadow-[0_24px_60px_rgba(0,0,0,0.28)]',
    'ring-1',
    'ring-black/5',
    'ring-black/6'
  );
  baseClone.style.position = 'absolute';
  baseClone.style.left = '0px';
  baseClone.style.right = 'auto';
  baseClone.style.bottom = 'auto';
  baseClone.style.transform = 'none';
  baseClone.style.display = 'flex';
  baseClone.style.visibility = 'visible';
  baseClone.style.opacity = '1';
  baseClone.style.backgroundColor = '#FFFFFF';
  baseClone.style.backdropFilter = 'none';
  baseClone.style.setProperty('-webkit-backdrop-filter', 'none');
  baseClone.style.margin = '0';
  baseClone.style.boxShadow = 'none';
  baseClone.style.pointerEvents = 'none';
  baseClone.style.animation = 'none';
  baseClone.style.transition = 'none';
  baseClone.style.willChange = 'auto';
  baseClone.style.width = `${winRect.width}px`;
  baseClone.style.height = `${winRect.height}px`;

  const baseScroll = baseClone.querySelector<HTMLElement>('[data-window-scroll-body="true"]');
  if (baseScroll) {
    baseScroll.style.overflow = 'hidden';
    if (savedScrollTop > 0) {
      const scrollWrap = document.createElement('div');
      scrollWrap.style.transform = `translate3d(0, ${-savedScrollTop}px, 0)`;
      while (baseScroll.firstChild) {
        scrollWrap.appendChild(baseScroll.firstChild);
      }
      baseScroll.appendChild(scrollWrap);
    }
  }

  const sliceHeight = winRect.height / sliceCount;
  const strips: HTMLDivElement[] = [];

  for (let i = 0; i < sliceCount; i += 1) {
    const outer = document.createElement('div');
    outer.style.position = 'fixed';
    outer.style.left = '0px';
    outer.style.top = '0px';
    outer.style.width = `${winRect.width}px`;
    // Extra 0.85px source height seals fractional subpixel seams cleanly below each row
    outer.style.height = `${i < sliceCount - 1 ? sliceHeight + 0.85 : sliceHeight}px`;
    outer.style.overflow = 'hidden';
    outer.style.transformOrigin = '0px 0px';
    outer.style.willChange = 'transform';
    outer.style.pointerEvents = 'none';
    outer.style.backfaceVisibility = 'hidden';
    outer.style.contain = 'layout style paint';

    const inner = baseClone.cloneNode(true) as HTMLElement;
    inner.style.top = `${-i * sliceHeight}px`;

    outer.appendChild(inner);
    overlay.appendChild(outer);
    strips.push(outer);
  }

  let lastOpacityStr = '1';

  const applyFrame = (p: number) => {
    const fade = Math.max(0, Math.min(1, (p - 0.88) / 0.12));
    const nextOpacityStr = fade === 0 ? '1' : (1 - fade * fade).toFixed(3);
    if (nextOpacityStr !== lastOpacityStr) {
      lastOpacityStr = nextOpacityStr;
      overlay.style.opacity = nextOpacityStr;
    }

    const d = computeGenieShadowPath(p, winRect, targetRect, 16);
    shadowOuterPath.setAttribute('d', d);
    shadowInnerPath.setAttribute('d', d);

    for (let i = 0; i < sliceCount; i += 1) {
      const g = computeGenieStripGeometry(i, sliceCount, p, winRect, targetRect);
      strips[i].style.transform = g.matrix3d;
    }
  };

  applyFrame(direction === 'minimize' ? 0 : 1);
  document.body.appendChild(overlay);

  let rafId = 0;
  let cancelled = false;
  let finished = false;
  let startTime: number | null = null;
  let safetyTimer: number | null = null;

  const finalize = () => {
    if (cancelled || finished) return;
    finished = true;
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (direction === 'restore') {
      // Snap overlay to exact final window rect, reveal real window underneath,
      // and peel overlay away on the very next paint frame (zero blank gap).
      applyFrame(0);
    }
    onComplete();
    rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      overlay.remove();
    });
  };

  const tick = (now: number) => {
    if (cancelled || finished) return;
    if (startTime === null) startTime = now;
    const raw = Math.min(1, (now - startTime) / durationMs);
    const p = direction === 'minimize' ? raw : 1 - raw;
    applyFrame(p);

    if (raw < 1) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      finalize();
    }
  };

  rafId = window.requestAnimationFrame(tick);
  safetyTimer = window.setTimeout(finalize, durationMs + 320);

  return () => {
    cancelled = true;
    if (safetyTimer !== null) {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    window.cancelAnimationFrame(rafId);
    overlay.remove();
  };
}
