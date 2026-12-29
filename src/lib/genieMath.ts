export interface GenieRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GenieStripGeometry {
  index: number;
  /** Top edge Y coordinate in viewport px */
  y0: number;
  /** Bottom edge Y coordinate in viewport px */
  y1: number;
  /** Top edge left X coordinate in viewport px */
  l0: number;
  /** Top edge right X coordinate in viewport px */
  r0: number;
  /** Bottom edge left X coordinate in viewport px */
  l1: number;
  /** Bottom edge right X coordinate in viewport px */
  r1: number;
  /** Strip top width in viewport px */
  topWidth: number;
  /** Strip bottom width in viewport px */
  botWidth: number;
  /** Strip height in viewport px */
  stripHeight: number;
  /** Exact CSS `matrix3d(...)` homography mapping [0,W]x[0,H] onto the exact curved trapezoid */
  matrix3d: string;
  /** Overall overlay opacity (solid until final slip into dock slot) */
  opacity: number;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/** Classic macOS cosine S-curve (zero horizontal slope at both top and bottom endpoints). */
function cosineSCurve(t: number): number {
  const c = clamp01(t);
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeInQuad(t: number): number {
  const c = clamp01(t);
  return c * c;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Evaluates a smooth, strictly-monotonic cosine S-curve macOS Genie funnel boundary
 * at normalized vertical coordinate `u` (`0` = top title bar, `1` = bottom edge).
 */
export function evaluateGenieBoundary(
  u: number,
  progress: number,
  winRect: GenieRect,
  targetRect: GenieRect
): { y: number; left: number; right: number } {
  const p = clamp01(progress);
  const cu = clamp01(u);

  const winTop = winRect.top;
  const winBot = winRect.top + winRect.height;
  const winLeft = winRect.left;
  const winRight = winRect.left + winRect.width;

  const dockTop = targetRect.top;
  const dockBot = targetRect.top + targetRect.height;
  const dockLeft = targetRect.left;
  const dockRight = targetRect.left + targetRect.width;

  // Vertical timing: bottom edge sweeps smoothly into the dock slot to form the classic
  // Genie neck while the top title bar glides behind it without stalling.
  const bottomEase = easeInOutCubic(clamp01(p / 0.5));
  const topEase = easeInQuad(clamp01((p - 0.14) / 0.86));

  const yTop = lerp(winTop, dockTop, topEase);
  const yBot = lerp(winBot, dockBot, bottomEase);
  const y = lerp(yTop, yBot, cu);

  // Stationary cosine S-curve funnel channel between window top and dock slot bottom.
  const channelSpan = Math.max(80, dockBot - winTop);
  const v = clamp01((y - winTop) / channelSpan);
  const funnelT = cosineSCurve(v);

  // Phase 1 pulls straight side walls smoothly into the curved funnel channel.
  const pinch = smoothstep(clamp01(p / 0.34));

  // Smooth lock guarantees exact dock rectangle match at p = 1.
  const endLock = smoothstep(clamp01((p - 0.76) / 0.24));
  const effectiveT = lerp(funnelT * pinch, 1, endLock);

  const left = lerp(winLeft, dockLeft, effectiveT);
  const right = lerp(winRight, dockRight, effectiveT);

  if (right < left + 1) {
    const mid = (left + right) * 0.5;
    return { y, left: mid - 0.5, right: mid + 0.5 };
  }

  return { y, left, right };
}

/**
 * Exact closed-form projective `matrix3d` homography mapping the local rectangle
 * `[0, srcW] × [0, srcH]` directly onto the horizontal-edged trapezoid:
 *   top:    (l0, y0) → (r0, y0)
 *   bottom: (l1, y1) → (r1, y1)
 *
 * Adjacent strips share the EXACT same `(l1, y1) → (r1, y1)` edge coordinates
 * for every pixel `x ∈ [0, srcW]`, producing zero stair-steps and zero text tearing.
 */
export function computeTrapezoidMatrix3d(
  srcW: number,
  srcH: number,
  l0: number,
  r0: number,
  y0: number,
  l1: number,
  r1: number,
  y1: number
): string {
  const safeW = Math.max(1, srcW);
  const safeH = Math.max(0.5, srcH);
  const w0 = Math.max(1, r0 - l0);
  const w1 = Math.max(1, r1 - l1);
  const s = w0 / w1;

  const a1 = w0 / safeW;
  const a2 = (l1 * s - l0) / safeH;
  const a4 = l0;
  const b2 = (y1 * s - y0) / safeH;
  const b4 = y0;
  const d2 = (s - 1) / safeH;

  return `matrix3d(${a1.toFixed(6)}, 0, 0, 0, ${a2.toFixed(6)}, ${b2.toFixed(6)}, 0, ${d2.toFixed(7)}, 0, 0, 1, 0, ${a4.toFixed(3)}, ${b4.toFixed(3)}, 0, 1)`;
}

/**
 * Computes exact continuous trapezoid homography geometry for strip `index`.
 */
export function computeGenieStripGeometry(
  index: number,
  sliceCount: number,
  progress: number,
  winRect: GenieRect,
  targetRect: GenieRect
): GenieStripGeometry {
  const safeCount = Math.max(2, sliceCount);
  const p = clamp01(progress);
  const sliceHeight = winRect.height / safeCount;

  const u0 = index / safeCount;
  const u1 = (index + 1) / safeCount;

  const b0 = evaluateGenieBoundary(u0, p, winRect, targetRect);
  const b1 = evaluateGenieBoundary(u1, p, winRect, targetRect);

  const topWidth = Math.max(1, b0.right - b0.left);
  const botWidth = Math.max(1, b1.right - b1.left);
  const stripHeight = Math.max(0.5, b1.y - b0.y);

  const matrix3d = computeTrapezoidMatrix3d(
    winRect.width,
    sliceHeight,
    b0.left,
    b0.right,
    b0.y,
    b1.left,
    b1.right,
    b1.y
  );

  // Stay completely crisp & opaque until the final 12% as the spout enters the dock slot
  const fade = clamp01((p - 0.88) / 0.12);
  const opacity = 1 - fade * fade;

  return {
    index,
    y0: b0.y,
    y1: b1.y,
    l0: b0.left,
    r0: b0.right,
    l1: b1.left,
    r1: b1.right,
    topWidth,
    botWidth,
    stripHeight,
    matrix3d,
    opacity,
  };
}

/**
 * Generates a single smooth closed SVG path matching the Genie silhouette
 * so we can render one soft curved ambient shadow behind the strips with zero seam artifacts.
 */
export function computeGenieShadowPath(
  progress: number,
  winRect: GenieRect,
  targetRect: GenieRect,
  samples = 24
): string {
  const safeSamples = Math.max(4, samples);
  const leftPoints: string[] = [];
  const rightPoints: string[] = [];

  for (let i = 0; i <= safeSamples; i += 1) {
    const u = i / safeSamples;
    const b = evaluateGenieBoundary(u, progress, winRect, targetRect);
    leftPoints.push(`${b.left.toFixed(1)} ${b.y.toFixed(1)}`);
    rightPoints.unshift(`${b.right.toFixed(1)} ${b.y.toFixed(1)}`);
  }

  return `M ${leftPoints.join(' L ')} L ${rightPoints.join(' L ')} Z`;
}
