import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeGenieShadowPath,
  computeGenieStripGeometry,
  computeTrapezoidMatrix3d,
  evaluateGenieBoundary,
} from './genieMath';

const WIN_RECT = { left: 320, top: 140, width: 700, height: 520 };
const DOCK_RECT = { left: 980, top: 830, width: 42, height: 42 };
const LEFT_DOCK_RECT = { left: 80, top: 830, width: 42, height: 42 };
const SLICES = 24;

function projectPoint(matrixStr: string, x: number, y: number): { x: number; y: number } {
  const nums = matrixStr
    .replace('matrix3d(', '')
    .replace(')', '')
    .split(',')
    .map((n) => Number(n.trim()));
  const xp = nums[0] * x + nums[4] * y + nums[12];
  const yp = nums[1] * x + nums[5] * y + nums[13];
  const wp = nums[3] * x + nums[7] * y + nums[15];
  return { x: xp / wp, y: yp / wp };
}

test('genie boundary matches exact window rect at p=0 and dock tile at p=1', () => {
  const startTop = evaluateGenieBoundary(0, 0, WIN_RECT, DOCK_RECT);
  const startBot = evaluateGenieBoundary(1, 0, WIN_RECT, DOCK_RECT);
  assert.equal(startTop.y, WIN_RECT.top);
  assert.equal(startTop.left, WIN_RECT.left);
  assert.equal(startTop.right, WIN_RECT.left + WIN_RECT.width);
  assert.equal(startBot.y, WIN_RECT.top + WIN_RECT.height);

  const endTop = evaluateGenieBoundary(0, 1, WIN_RECT, DOCK_RECT);
  const endBot = evaluateGenieBoundary(1, 1, WIN_RECT, DOCK_RECT);
  assert.equal(endTop.y, DOCK_RECT.top);
  assert.equal(endTop.left, DOCK_RECT.left);
  assert.equal(endTop.right, DOCK_RECT.left + DOCK_RECT.width);
  assert.equal(endBot.y, DOCK_RECT.top + DOCK_RECT.height);
});

test('projective matrix3d homography maps all 4 corners exactly and joins adjacent strips seamlessly', () => {
  const m = computeTrapezoidMatrix3d(700, 20, 320, 1020, 140, 420, 880, 175);
  const tl = projectPoint(m, 0, 0);
  const tr = projectPoint(m, 700, 0);
  const bl = projectPoint(m, 0, 20);
  const br = projectPoint(m, 700, 20);

  assert.ok(Math.abs(tl.x - 320) < 0.05 && Math.abs(tl.y - 140) < 0.05);
  assert.ok(Math.abs(tr.x - 1020) < 0.05 && Math.abs(tr.y - 140) < 0.05);
  assert.ok(Math.abs(bl.x - 420) < 0.05 && Math.abs(bl.y - 175) < 0.05);
  assert.ok(Math.abs(br.x - 880) < 0.05 && Math.abs(br.y - 175) < 0.05);

  const sliceH = WIN_RECT.height / SLICES;
  for (const target of [DOCK_RECT, LEFT_DOCK_RECT]) {
    for (const p of [0, 0.25, 0.48, 0.72, 1]) {
      let prevBL: { x: number; y: number } | null = null;
      let prevBR: { x: number; y: number } | null = null;
      for (let i = 0; i < SLICES; i += 1) {
        const s = computeGenieStripGeometry(i, SLICES, p, WIN_RECT, target);
        const curTL = projectPoint(s.matrix3d, 0, 0);
        const curTR = projectPoint(s.matrix3d, WIN_RECT.width, 0);
        const curBL = projectPoint(s.matrix3d, 0, sliceH);
        const curBR = projectPoint(s.matrix3d, WIN_RECT.width, sliceH);

        assert.ok(curBL.y > curTL.y, `Strip ${i} must have positive height`);
        if (prevBL && prevBR) {
          assert.ok(Math.abs(curTL.x - prevBL.x) < 0.1 && Math.abs(curTL.y - prevBL.y) < 0.1);
          assert.ok(Math.abs(curTR.x - prevBR.x) < 0.1 && Math.abs(curTR.y - prevBR.y) < 0.1);
        }
        prevBL = curBL;
        prevBR = curBR;
      }
    }
  }
});

test('genie funnels bottom tighter than mid and top along smooth cosine S-curve', () => {
  const top = computeGenieStripGeometry(0, SLICES, 0.48, WIN_RECT, DOCK_RECT);
  const mid = computeGenieStripGeometry(Math.floor(SLICES / 2), SLICES, 0.48, WIN_RECT, DOCK_RECT);
  const bot = computeGenieStripGeometry(SLICES - 1, SLICES, 0.48, WIN_RECT, DOCK_RECT);

  assert.ok(top.topWidth > mid.topWidth, `top (${top.topWidth}) > mid (${mid.topWidth})`);
  assert.ok(mid.topWidth > bot.botWidth, `mid (${mid.topWidth}) > bot (${bot.botWidth})`);
  assert.equal(top.opacity, 1, 'Genie should stay fully opaque mid-flight');

  const path = computeGenieShadowPath(0.48, WIN_RECT, DOCK_RECT, 20);
  assert.ok(path.startsWith('M ') && path.endsWith(' Z'), 'Shadow path must be closed SVG path');
});
