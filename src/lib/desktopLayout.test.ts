import assert from 'node:assert/strict';
import test from 'node:test';
import { portfolioData } from '../data/portfolioData';
import {
  buildDefaultPositions,
  buildDesktopItems,
  clampIconPosition,
  closeTopWindowState,
  closeWindowState,
  focusWindowState,
  isDragDistanceExceeded,
  minimizeWindowState,
  moveWindowState,
  openWindowState,
  restoreWindowState,
  toggleMaximizeWindowState,
  type DesktopWindowState,
} from './desktopLayout';

const DESKTOP_VIEWPORT = { width: 1440, height: 900 };

test('buildDesktopItems maps only the 11 selected desktop icons and keeps positions clamped above dock', () => {
  const items = buildDesktopItems(portfolioData);
  assert.equal(items.length, 11, `Expected 11 selected desktop icons, got ${items.length}`);

  const ids = new Set(items.map((item) => item.id));
  assert.equal(ids.size, items.length, 'Desktop item IDs must be unique');

  const expectedIds = [
    'icon-proj-1',
    'icon-exp-1',
    'icon-proj-2',
    'icon-credentials',
    'icon-community',
    'icon-education',
    'icon-toolkit',
    'icon-languages',
    'icon-about',
    'icon-hackathon',
    'icon-contact',
  ];
  for (const expectedId of expectedIds) {
    assert.equal(ids.has(expectedId), true, `Expected ${expectedId} on desktop`);
  }

  const removedIds = [
    'icon-cred-nptel',
    'icon-cred-gcp',
    'icon-proj-4',
    'icon-cred-accenture',
    'icon-exp-2',
    'icon-proj-3',
    'icon-cred-oracle',
    'icon-arcade',
    'icon-cred-salesforce',
    'icon-cred-supabase',
  ];
  for (const removedId of removedIds) {
    assert.equal(ids.has(removedId), false, `${removedId} should be removed from desktop`);
  }

  for (const item of items) {
    const clamped = clampIconPosition(item.defaultPosition);
    assert.equal(item.defaultPosition.x, clamped.x, `${item.id} x should be within bounds`);
    assert.equal(item.defaultPosition.y, clamped.y, `${item.id} y should be within bounds`);
  }
});

test('buildDesktopItems avoids pairwise overlaps and keeps center eye/nose/mouth clear', () => {
  const items = buildDesktopItems(portfolioData);

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      const dx = Math.abs(a.defaultPosition.x - b.defaultPosition.x);
      const dy = Math.abs(a.defaultPosition.y - b.defaultPosition.y);
      const tooClose = dx < 7.5 && dy < 10;
      assert.equal(
        tooClose,
        false,
        `Icons ${a.id} (${a.defaultPosition.x},${a.defaultPosition.y}) and ${b.id} (${b.defaultPosition.x},${b.defaultPosition.y}) are too close`
      );
    }
  }

  // Keep Shiva's eyes, nose, and mouth corridor completely unobstructed
  for (const item of items) {
    const inFaceZone =
      item.defaultPosition.x > 33 &&
      item.defaultPosition.x < 53 &&
      item.defaultPosition.y > 25 &&
      item.defaultPosition.y < 57;
    assert.equal(inFaceZone, false, `${item.id} encroaches on the central face features`);
  }
});

test('clampIconPosition enforces safe edges', () => {
  assert.deepEqual(clampIconPosition({ x: -12, y: 0 }), { x: 5, y: 7 });
  assert.deepEqual(clampIconPosition({ x: 120, y: 98 }), { x: 95, y: 81 });
  assert.deepEqual(clampIconPosition({ x: 45, y: 50 }), { x: 45, y: 50 });
});

test('window manager handles open, focus, move, maximize, close, and Escape top close', () => {
  let windows: DesktopWindowState[] = [];

  windows = openWindowState(
    windows,
    { id: 'proj-1', kind: 'project', title: 'AI CALL AUDITOR', refId: 'proj-1' },
    DESKTOP_VIEWPORT
  );
  assert.equal(windows.length, 1);

  windows = openWindowState(
    windows,
    { id: 'about', kind: 'about', title: 'ABOUT ME' },
    DESKTOP_VIEWPORT
  );
  assert.equal(windows.length, 2);
  assert.ok(windows[1].zIndex > windows[0].zIndex);

  windows = openWindowState(
    windows,
    { id: 'proj-1', kind: 'project', title: 'AI CALL AUDITOR', refId: 'proj-1' },
    DESKTOP_VIEWPORT
  );
  assert.equal(windows.length, 2);
  assert.ok(windows[0].zIndex > windows[1].zIndex);

  windows = focusWindowState(windows, 'about');
  assert.ok(windows[1].zIndex > windows[0].zIndex);

  windows = moveWindowState(windows, 'about', -900, 10, DESKTOP_VIEWPORT);
  assert.ok(windows[1].x > -400);
  assert.equal(windows[1].y, 24);

  windows = toggleMaximizeWindowState(windows, 'about');
  assert.equal(windows[1].maximized, true);
  const maxXBefore = windows[1].x;
  windows = moveWindowState(windows, 'about', 200, 200, DESKTOP_VIEWPORT);
  assert.equal(windows[1].x, maxXBefore);

  windows = closeTopWindowState(windows);
  assert.equal(windows.length, 1);
  assert.equal(windows[0].id, 'proj-1');

  windows = closeWindowState(windows, 'proj-1');
  assert.equal(windows.length, 0);
});

test('isDragDistanceExceeded separates click from drag', () => {
  assert.equal(isDragDistanceExceeded(10, 10, 12, 13), false);
  assert.equal(isDragDistanceExceeded(10, 10, 18, 10), true);
});

test('buildDefaultPositions clones coordinate objects cleanly', () => {
  const items = buildDesktopItems(portfolioData);
  const pos = buildDefaultPositions(items);
  pos[items[0].id].x = 99;
  assert.notEqual(items[0].defaultPosition.x, 99);
});

test('window manager handles minimize, restore, reopen, and Escape skipping minimized windows', () => {
  let windows: DesktopWindowState[] = [];

  windows = openWindowState(
    windows,
    { id: 'about', kind: 'about', title: 'ABOUT ME' },
    DESKTOP_VIEWPORT
  );
  windows = openWindowState(
    windows,
    { id: 'contact', kind: 'contact', title: 'GET IN TOUCH' },
    DESKTOP_VIEWPORT
  );

  // Minimize the top window (contact)
  windows = minimizeWindowState(windows, 'contact');
  assert.equal(windows.find((w) => w.id === 'contact')?.minimized, true);
  assert.equal(windows.find((w) => w.id === 'about')?.minimized, false);

  // Escape should close the top visible window (about), leaving minimized contact intact
  windows = closeTopWindowState(windows);
  assert.equal(windows.length, 1);
  assert.equal(windows[0].id, 'contact');
  assert.equal(windows[0].minimized, true);

  // Restoring unminimizes and keeps window state
  windows = restoreWindowState(windows, 'contact');
  assert.equal(windows[0].minimized, false);

  // Re-opening a minimized window also restores it
  windows = minimizeWindowState(windows, 'contact');
  windows = openWindowState(
    windows,
    { id: 'contact', kind: 'contact', title: 'GET IN TOUCH' },
    DESKTOP_VIEWPORT
  );
  assert.equal(windows[0].minimized, false);
});
