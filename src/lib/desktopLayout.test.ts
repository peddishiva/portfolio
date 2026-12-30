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

test('buildDesktopItems maps the 14 selected desktop icons including Simpbook, Zunesha, and AutoDevOps AI', () => {
  const items = buildDesktopItems(portfolioData);
  assert.equal(items.length, 14, `Expected 14 selected desktop icons, got ${items.length}`);

  const ids = new Set(items.map((item) => item.id));
  assert.equal(ids.size, items.length, 'Desktop item IDs must be unique');

  const expectedIds = [
    'icon-proj-1',
    'icon-simpbook',
    'icon-zunesha',
    'icon-autodevops',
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

test('buildDesktopItems matches Call Auditor, Career Advisor, Simpbook, Job-Radar, Zunesha, and AutoDevOps AI with Supabase UUID order', () => {
  const base = portfolioData.projects.items[0];
  const uuidProjects = [
    { ...base, id: 'uuid-simpbook', title: 'Simpbook – Smart Digital Khata', githubUrl: 'https://github.com/peddishiva/Simpbook-web' },
    { ...base, id: 'uuid-call', title: 'AI Call Auditor', githubUrl: 'https://github.com/peddishiva/AI-Call-Auditor' },
    { ...base, id: 'uuid-zunesha', title: 'Zunesha', githubUrl: 'https://github.com/peddishiva/Zunesha' },
    { ...base, id: 'uuid-career', title: 'AI Career Advisor', githubUrl: 'https://github.com/peddishiva/AI-Career-Advisor' },
    { ...base, id: 'uuid-radar', title: 'AI Job Radar – Intelligent Job Monitoring & Automation', githubUrl: 'https://github.com/peddishiva/Job-Radar' },
    { ...base, id: 'uuid-devops', title: 'AutoDevOps AI – Intelligent DevOps Automation', githubUrl: 'https://github.com/peddishiva/AutoDevOps_AI-Automation' },
  ];
  const items = buildDesktopItems({
    ...portfolioData,
    projects: { ...portfolioData.projects, items: uuidProjects },
  });

  const callIcon = items.find((i) => i.id === 'icon-proj-1');
  const simpbookIcon = items.find((i) => i.id === 'icon-simpbook');
  const careerIcon = items.find((i) => i.id === 'icon-proj-2');
  const radarIcon = items.find((i) => i.id === 'icon-job-radar');
  const zuneshaIcon = items.find((i) => i.id === 'icon-zunesha');
  const devopsIcon = items.find((i) => i.id === 'icon-autodevops');

  assert.equal(callIcon?.artwork, 'call-auditor');
  assert.equal(callIcon?.refId, 'uuid-call');
  assert.equal(callIcon?.label, 'AI Call Auditor');

  assert.equal(simpbookIcon?.artwork, 'simpbook');
  assert.equal(simpbookIcon?.refId, 'uuid-simpbook');
  assert.equal(simpbookIcon?.label, 'Simpbook – Smart Digital Khata');

  assert.equal(careerIcon?.artwork, 'career-advisor');
  assert.equal(careerIcon?.refId, 'uuid-career');

  assert.equal(radarIcon?.artwork, 'job-radar');
  assert.equal(radarIcon?.refId, 'uuid-radar');
  assert.equal(radarIcon?.label, 'AI Job Radar');

  assert.equal(zuneshaIcon?.artwork, 'zunesha');
  assert.equal(zuneshaIcon?.refId, 'uuid-zunesha');
  assert.equal(zuneshaIcon?.label, 'Zunesha');

  assert.equal(devopsIcon?.artwork, 'autodevops');
  assert.equal(devopsIcon?.refId, 'uuid-devops');
  assert.equal(devopsIcon?.label, 'AutoDevOps AI');

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      const tooClose =
        Math.abs(a.defaultPosition.x - b.defaultPosition.x) < 7.5 &&
        Math.abs(a.defaultPosition.y - b.defaultPosition.y) < 10;
      assert.equal(
        tooClose,
        false,
        `Icons ${a.id} (${a.defaultPosition.x},${a.defaultPosition.y}) and ${b.id} (${b.defaultPosition.x},${b.defaultPosition.y}) overlap`
      );
    }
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
