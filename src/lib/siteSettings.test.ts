import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_DOCK_ORDER,
  DEFAULT_WALLPAPER_URL,
  getOrderedVisibleDockIds,
  normalizeDockConfig,
  normalizeSiteSettings,
  resolveDockItemMeta,
  safeAssetUrl,
  safeExternalHttpUrl,
  sanitizeAccentColor,
} from './siteSettings';
import { portfolioData } from '../data/portfolioData';
import {
  buildAllDesktopItemsWithOverrides,
  buildDesktopItems,
  clampAllWindowsToViewport,
  openWindowState,
  resizeWindowState,
} from './desktopLayout';
import { applyPortfolioRowsToData } from './portfolioMapping';

test('safeAssetUrl accepts /assets/ and http(s) URLs and rejects unsafe schemes', () => {
  assert.equal(safeAssetUrl('/assets/aistudio/left_view_a3c56bf9.png'), '/assets/aistudio/left_view_a3c56bf9.png');
  assert.equal(safeAssetUrl('https://example.com/pic.png'), 'https://example.com/pic.png');
  assert.equal(safeAssetUrl('http://example.com/resume.pdf'), 'http://example.com/resume.pdf');
  assert.equal(safeAssetUrl('javascript:alert(1)', 'fallback'), 'fallback');
  assert.equal(safeAssetUrl('data:image/svg+xml,<svg/>', ''), '');
  assert.equal(safeAssetUrl('//evil.com/x.png', ''), '');
  assert.equal(safeAssetUrl('/assets/../secret.txt', ''), '');
});

test('sanitizeAccentColor enforces allowlisted presets only', () => {
  assert.equal(sanitizeAccentColor('#0f766e'), '#0F766E');
  assert.equal(sanitizeAccentColor('#111111'), '#111111');
  assert.equal(sanitizeAccentColor('#ff00ff'), DEFAULT_ACCENT_COLOR);
  assert.equal(sanitizeAccentColor('red; background:url(x)'), DEFAULT_ACCENT_COLOR);
});

test('normalizeSiteSettings sanitizes wallpaper, dock config, icon overrides, and UI copy', () => {
  const settings = normalizeSiteSettings({
    wallpaper_url: 'javascript:alert(1)',
    resume_url: 'https://cdn.example.com/cv.pdf',
    accent_color: '#7c3aed',
    icon_overrides: {
      'icon-about': { label: '  ABOUT SHIVA  ', hidden: true, order: 3, imageUrl: 'https://cdn.example.com/a.png' },
      'bad id!': { label: 'nope' },
    },
    dock_config: {
      hiddenIds: ['stack-n8n', 'nonexistent-id'],
      order: ['app-projects', 'social-github'],
    },
    ui_copy: {
      aboutHeadline: '  Hello World  ',
      primaryFocus: ['AI', '  ', 'Systems'],
    },
  });

  assert.equal(settings.wallpaperUrl, DEFAULT_WALLPAPER_URL);
  assert.equal(settings.resumeUrl, 'https://cdn.example.com/cv.pdf');
  assert.equal(settings.accentColor, '#7C3AED');
  assert.equal(settings.iconOverrides['icon-about']?.label, 'ABOUT SHIVA');
  assert.equal(settings.iconOverrides['icon-about']?.hidden, true);
  assert.equal(settings.iconOverrides['bad id!'], undefined);
  assert.deepEqual(settings.dockConfig.hiddenIds, ['stack-n8n']);
  assert.equal(settings.dockConfig.order[0], 'app-projects');
  assert.equal(settings.dockConfig.order[1], 'social-github');
  assert.equal(settings.dockConfig.order.length, DEFAULT_DOCK_ORDER.length);
  assert.deepEqual(settings.uiCopy.primaryFocus, ['AI', 'Systems']);
});

test('getOrderedVisibleDockIds hides excluded items while keeping default completeness', () => {
  const cfg = normalizeDockConfig({ hiddenIds: ['util-tidy', 'stack-py'], order: ['app-about', 'app-projects'] });
  const visible = getOrderedVisibleDockIds(cfg);
  assert.equal(visible[0], 'app-about');
  assert.equal(visible[1], 'app-projects');
  assert.equal(visible.includes('util-tidy'), false);
  assert.equal(visible.includes('stack-py'), false);
});

test('buildDesktopItems applies admin overrides and keeps hidden icons visible in admin builder', () => {
  const customized = applyPortfolioRowsToData(portfolioData, {
    siteSettings: {
      wallpaper_url: DEFAULT_WALLPAPER_URL,
      accent_color: '#1D6DF3',
      icon_overrides: {
        'icon-about': { label: 'BIO.MD', hidden: true, order: 0 },
        'icon-contact': { label: 'REACH OUT', order: 0, imageUrl: 'https://example.com/mail.png' },
        'icon-proj-1': { order: 2 },
      },
      dock_config: {},
      ui_copy: { aboutHeadline: 'Custom About Headline' },
    },
    projects: [
      {
        id: 'proj-1',
        title: 'Custom Project',
        category: 'AI',
        description: 'Desc',
        technologies: ['Python'],
        github_url: 'https://github.com/peddishiva',
        image_url: 'https://example.com/shot.png',
        is_published: true,
        display_order: 1,
      },
    ],
  });

  const publicItems = buildDesktopItems(customized);
  assert.equal(publicItems.some((i) => i.id === 'icon-about'), false);
  assert.equal(publicItems[0]?.id, 'icon-contact');
  assert.equal(publicItems[0]?.label, 'REACH OUT');
  assert.equal(publicItems[0]?.imageUrl, 'https://example.com/mail.png');
  assert.equal(customized.about.headline, 'Custom About Headline');
  assert.equal(customized.projects.items[0]?.imageUrl, 'https://example.com/shot.png');

  const adminItems = buildAllDesktopItemsWithOverrides(customized);
  assert.equal(adminItems.some((i) => i.id === 'icon-about' && i.hidden === true), true);
});

test('resizeWindowState and clampAllWindowsToViewport keep windows inside viewport', () => {
  const desktop = { width: 1440, height: 900 };
  let wins = openWindowState([], { id: 'about', kind: 'about', title: 'ABOUT ME' }, desktop);
  wins = resizeWindowState(wins, 'about', 100, 100, desktop);
  assert.equal(wins[0].width, 360);
  assert.equal(wins[0].height, 280);

  wins = resizeWindowState(wins, 'about', 900, 700, desktop);
  assert.equal(wins[0].width, 900);
  assert.equal(wins[0].height, 700);

  const shrunk = clampAllWindowsToViewport(wins, { width: 768, height: 640 });
  assert.ok(shrunk[0].width <= 768 - 32);
  assert.ok(shrunk[0].height <= 640 - 116);
});

test('safeExternalHttpUrl allows only http(s) URLs and rejects relative or dangerous schemes', () => {
  assert.equal(safeExternalHttpUrl('https://github.com/example', ''), 'https://github.com/example');
  assert.equal(safeExternalHttpUrl('http://example.com', ''), 'http://example.com/');
  assert.equal(safeExternalHttpUrl('/assets/local.png', 'fallback'), 'fallback');
  assert.equal(safeExternalHttpUrl('javascript:alert(1)', 'fallback'), 'fallback');
  assert.equal(safeExternalHttpUrl('data:text/html,hi', ''), '');
});

test('normalizeDockConfig and resolveDockItemMeta sanitize and resolve full dock icon overrides', () => {
  const cfg = normalizeDockConfig({
    hiddenIds: ['util-tidy'],
    order: ['app-about', 'app-projects'],
    overrides: {
      'stack-py': {
        label: '  Python AI  ',
        badgeText: 'PY3!',
        imageUrl: 'https://cdn.example.com/py.png',
        href: 'https://ignored.example.com',
        hideOnMobile: false,
      },
      'social-github': {
        label: 'My GitHub',
        href: 'https://github.com/custom-user',
        badgeText: 'GH',
        imageUrl: 'javascript:alert(1)',
      },
      'unknown-dock-id': {
        label: 'Invalid',
      },
    },
  });

  assert.equal(cfg.overrides?.['unknown-dock-id'], undefined);
  assert.equal(cfg.overrides?.['stack-py']?.badgeText, 'PY3!');
  assert.equal(cfg.overrides?.['stack-py']?.href, undefined);
  assert.equal(cfg.overrides?.['social-github']?.badgeText, undefined);
  assert.equal(cfg.overrides?.['social-github']?.imageUrl, undefined);

  const pyMeta = resolveDockItemMeta('stack-py', cfg);
  assert.equal(pyMeta?.label, 'Python AI');
  assert.equal(pyMeta?.badgeText, 'PY3!');
  assert.equal(pyMeta?.imageUrl, 'https://cdn.example.com/py.png');
  assert.equal(pyMeta?.hideOnMobile, false);
  assert.equal(pyMeta?.hidden, false);

  const ghMeta = resolveDockItemMeta('social-github', cfg, 'https://github.com/default-user');
  assert.equal(ghMeta?.label, 'My GitHub');
  assert.equal(ghMeta?.href, 'https://github.com/custom-user');

  const tidyMeta = resolveDockItemMeta('util-tidy', cfg);
  assert.equal(tidyMeta?.hidden, true);
  assert.equal(tidyMeta?.hideOnMobile, true);
});

