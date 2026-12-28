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
  onComplete: () => void;
}

/**
 * Finds the best dock slot rectangle for a window minimize/restore animation.
 */
export function resolveGenieTargetRect(winId: string, fallbackKind: string): GenieRect {
  const target =
    document.querySelector(`[data-dock-window="${winId}"]`) ??
    document.querySelector('[data-dock-minimize-target="true"]') ??
    document.querySelector(`[data-dock-kind="${fallbackKind}"]`) ??
    document.querySelector('nav[aria-label="Portfolio Dock"]');

  if (target) {
    const r = target.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    }
  }

  const dock = document.querySelector('nav[aria-label="Portfolio Dock"]');
  if (dock) {
    const r = dock.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return {
        left: r.right - 52,
        top: r.top + (r.height - 40) / 2,
        width: 40,
        height: 40,
      };
    }
  }

  return {
    left: Math.round(window.innerWidth * 0.7 - 20),
    top: window.innerHeight - 58,
    width: 40,
    height: 40,
  };
}

/**
 * Plays a GPU-accelerated, pixel-continuous 24-strip projective `matrix3d` macOS Genie mesh.
 *
 * Every strip shares its exact bottom edge vertices `(l1, y1) -> (r1, y1)` with the next strip's
 * top edge vertices via an exact projective homography — zero stair-steps, zero sheared gaps,
 * zero duplicated text, zero `clip-path`, and zero layout reflows per frame.
 */
export function startGenieOverlayAnimation({
  sourceEl,
  targetRect,
  direction,
  durationMs = direction === 'minimize' ? 620 : 520,
  sliceCount = 28,
  sourceRectOverride,
  onComplete,
}: GenieAnimationOptions): () => void {
  const rect = sourceRectOverride ?? sourceEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    onComplete();
    return () => {};
  }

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
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = '59';
  overlay.style.overflow = 'hidden';

  // Single soft curved ambient shadow behind the strips (avoids horizontal seam darkening)
  const svgNS = 'http://www.w3.org/2000/svg';
  const shadowSvg = document.createElementNS(svgNS, 'svg');
  shadowSvg.setAttribute('width', '100%');
  shadowSvg.setAttribute('height', '100%');
  shadowSvg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);
  shadowSvg.style.position = 'fixed';
  shadowSvg.style.inset = '0';
  shadowSvg.style.width = '100vw';
  shadowSvg.style.height = '100vh';
  shadowSvg.style.pointerEvents = 'none';
  shadowSvg.style.filter = 'blur(20px)';
  shadowSvg.style.transform = 'translateY(10px)';

  const shadowPath = document.createElementNS(svgNS, 'path');
  shadowPath.setAttribute('fill', 'rgba(0, 0, 0, 0.22)');
  shadowSvg.appendChild(shadowPath);
  overlay.appendChild(shadowSvg);

  // Prepare clean base clone once, then duplicate cheaply
  const baseClone = sourceEl.cloneNode(true) as HTMLElement;
  baseClone.removeAttribute('id');
  baseClone.removeAttribute('role');
  baseClone.removeAttribute('aria-label');
  baseClone.removeAttribute('aria-modal');
  baseClone.removeAttribute('aria-hidden');
  baseClone.classList.remove(
    'animate-fadeIn',
    'backdrop-blur-2xl',
    'bg-white/95',
    'shadow-[0_30px_76px_rgba(0,0,0,0.24)]',
    'shadow-[0_14px_36px_rgba(0,0,0,0.14)]',
    'shadow-[0_24px_60px_rgba(0,0,0,0.28)]',
    'ring-1',
    'ring-black/5'
  );
  baseClone.style.position = 'absolute';
  baseClone.style.left = '0px';
  baseClone.style.display = 'flex';
  baseClone.style.visibility = 'visible';
  baseClone.style.opacity = '1';
  baseClone.style.backgroundColor = '#FFFFFF';
  baseClone.style.margin = '0';
  baseClone.style.boxShadow = 'none';
  baseClone.style.pointerEvents = 'none';
  baseClone.style.animation = 'none';
  baseClone.style.transition = 'none';
  baseClone.style.width = `${winRect.width}px`;
  baseClone.style.height = `${winRect.height}px`;

  const baseScroll = baseClone.querySelector<HTMLElement>('[data-window-scroll-body="true"]');
  if (baseScroll) {
    baseScroll.style.overflow = 'hidden';
    if (savedScrollTop > 0) {
      const scrollWrap = document.createElement('div');
      scrollWrap.style.transform = `translateY(${-savedScrollTop}px)`;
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
    // Extra 0.8px source height seals fractional subpixel seams cleanly below each row
    outer.style.height = `${i < sliceCount - 1 ? sliceHeight + 0.85 : sliceHeight}px`;
    outer.style.overflow = 'hidden';
    outer.style.transformOrigin = '0px 0px';
    outer.style.willChange = 'transform';
    outer.style.pointerEvents = 'none';
    outer.style.backfaceVisibility = 'hidden';

    const inner = baseClone.cloneNode(true) as HTMLElement;
    inner.style.top = `${-i * sliceHeight}px`;

    outer.appendChild(inner);
    overlay.appendChild(outer);
    strips.push(outer);
  }

  const applyFrame = (p: number) => {
    const fade = Math.max(0, Math.min(1, (p - 0.88) / 0.12));
    overlay.style.opacity = (1 - fade * fade).toFixed(3);

    shadowPath.setAttribute('d', computeGenieShadowPath(p, winRect, targetRect, 24));

    for (let i = 0; i < sliceCount; i += 1) {
      const g = computeGenieStripGeometry(i, sliceCount, p, winRect, targetRect);
      strips[i].style.transform = g.matrix3d;
    }
  };

  applyFrame(direction === 'minimize' ? 0 : 1);
  document.body.appendChild(overlay);

  let rafId = 0;
  let cancelled = false;
  let startTime: number | null = null;

  const tick = (now: number) => {
    if (cancelled) return;
    if (startTime === null) startTime = now;
    const raw = Math.min(1, (now - startTime) / durationMs);
    const p = direction === 'minimize' ? raw : 1 - raw;
    applyFrame(p);

    if (raw < 1) {
      rafId = window.requestAnimationFrame(tick);
    } else if (direction === 'restore') {
      // Snap overlay to exact final window rect, reveal real window underneath,
      // and peel overlay away on the very next paint frame (zero blank gap).
      applyFrame(0);
      onComplete();
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        overlay.remove();
      });
    } else {
      onComplete();
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        overlay.remove();
      });
    }
  };

  rafId = window.requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    window.cancelAnimationFrame(rafId);
    overlay.remove();
  };
}
