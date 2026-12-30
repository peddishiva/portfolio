import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_DOCK_ICON_SIZE,
  DEFAULT_DOCK_ORDER,
  DEFAULT_HOME_ICON_SIZE,
  DEFAULT_WALLPAPER_URL,
  SAFE_ACCENT_PRESETS,
  getOrderedVisibleDockIds,
  normalizeCustomDockItems,
  normalizeDockConfig,
  normalizeIconOverrides,
  normalizeIconSizes,
  normalizeSiteSettings,
  normalizeUiCopy,
  resolveDockItemMeta,
  safeAssetUrl,
  safeExternalHttpUrl,
  sanitizeAccentColor,
} from './siteSettings';
import { portfolioData } from '../data/portfolioData';
import {
  DOCK_RESERVED_BOTTOM_PX,
  buildAllDesktopItemsWithOverrides,
  buildDeletedBuiltinDesktopItems,
  buildDesktopItems,
  clampAllWindowsToViewport,
  findFreeDesktopSlot,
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

test('sanitizeAccentColor enforces allowlisted presets including Classic Blue #0258D0', () => {
  assert.equal(sanitizeAccentColor('#0f766e'), '#0F766E');
  assert.equal(sanitizeAccentColor('#111111'), '#111111');
  assert.equal(sanitizeAccentColor('#0258d0'), '#0258D0');
  assert.equal(sanitizeAccentColor('#1d6df3'), '#1D6DF3');
  assert.equal(SAFE_ACCENT_PRESETS.some((p) => p.hex === '#0258D0'), true);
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
  assert.ok(shrunk[0].height <= 640 - DOCK_RESERVED_BOTTOM_PX - 16);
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

test('normalizeIconOverrides sanitizes custom Home-Screen icons and clamps coordinates', () => {
  const overrides = normalizeIconOverrides({
    'custom-notes': {
      label: '  MY NOTES  ',
      subtitle: '  Essays  ',
      isCustom: true,
      targetType: 'window',
      windowKind: 'about',
      refId: 'valid-ref_1',
      artwork: 'about',
      shape: 'portrait',
      posX: 140,
      posY: -12,
      labelTone: 'light',
      imageUrl: 'https://cdn.example.com/notes.png',
    },
    'custom-ext': {
      label: 'Blog',
      isCustom: true,
      targetType: 'external',
      href: 'https://example.com/blog',
      windowKind: 'invalid-kind',
      artwork: 'invalid-art',
      shape: 'hexagon',
      posX: 12,
      posY: 22,
      labelTone: 'purple',
    },
    'custom-unsafe': {
      label: 'Bad Link',
      isCustom: true,
      targetType: 'external',
      href: 'javascript:alert(1)',
      refId: 'bad ref!',
    },
  });

  assert.equal(overrides['custom-notes']?.isCustom, true);
  assert.equal(overrides['custom-notes']?.label, 'MY NOTES');
  assert.equal(overrides['custom-notes']?.windowKind, 'about');
  assert.equal(overrides['custom-notes']?.artwork, 'about');
  assert.equal(overrides['custom-notes']?.shape, 'portrait');
  assert.equal(overrides['custom-notes']?.posX, 95);
  assert.equal(overrides['custom-notes']?.posY, 7);
  assert.equal(overrides['custom-notes']?.labelTone, 'light');
  assert.equal(overrides['custom-notes']?.refId, 'valid-ref_1');

  assert.equal(overrides['custom-ext']?.targetType, 'external');
  assert.equal(overrides['custom-ext']?.href, 'https://example.com/blog');
  assert.equal(overrides['custom-ext']?.windowKind, undefined);
  assert.equal(overrides['custom-ext']?.artwork, undefined);
  assert.equal(overrides['custom-ext']?.shape, undefined);
  assert.equal(overrides['custom-ext']?.labelTone, undefined);

  assert.equal(overrides['custom-unsafe']?.href, undefined);
  assert.equal(overrides['custom-unsafe']?.refId, undefined);
});

test('buildDesktopItems appends custom icons without altering defaults and respects hidden state', () => {
  const defaultCount = buildDesktopItems(portfolioData).length;
  assert.equal(defaultCount, 14);

  const customized = applyPortfolioRowsToData(portfolioData, {
    siteSettings: {
      wallpaper_url: DEFAULT_WALLPAPER_URL,
      accent_color: '#1D6DF3',
      icon_overrides: {
        'custom-blog': {
          label: 'BLOG',
          isCustom: true,
          targetType: 'external',
          href: 'https://example.com/blog',
          artwork: 'contact',
          shape: 'square',
          posX: 35,
          posY: 15,
          order: 15,
        },
        'custom-hidden': {
          label: 'DRAFT',
          isCustom: true,
          targetType: 'window',
          windowKind: 'projects-index',
          hidden: true,
          order: 16,
        },
      },
      dock_config: {},
      ui_copy: {},
    },
  });

  const publicItems = buildDesktopItems(customized);
  assert.equal(publicItems.length, 15);
  const blog = publicItems.find((i) => i.id === 'custom-blog');
  assert.ok(blog);
  assert.equal(blog.isCustom, true);
  assert.equal(blog.externalUrl, 'https://example.com/blog');
  assert.equal(publicItems.some((i) => i.id === 'custom-hidden'), false);

  const adminItems = buildAllDesktopItemsWithOverrides(customized);
  assert.equal(adminItems.length, 16);
  assert.equal(adminItems.some((i) => i.id === 'custom-hidden' && i.hidden === true), true);
});

test('findFreeDesktopSlot avoids colliding with existing icons', () => {
  const baseItems = buildDesktopItems(portfolioData);
  const slot = findFreeDesktopSlot(baseItems);
  assert.ok(slot.x >= 5 && slot.x <= 95);
  assert.ok(slot.y >= 7 && slot.y <= 81);
  for (const item of baseItems) {
    const collides =
      Math.abs(item.defaultPosition.x - slot.x) < 10 &&
      Math.abs(item.defaultPosition.y - slot.y) < 12;
    assert.equal(collides, false);
  }
});

test('normalizeIconSizes returns defaults (Home 60, Dock 40) and clamps out-of-range values', () => {
  assert.equal(DEFAULT_HOME_ICON_SIZE, 60);
  assert.equal(DEFAULT_DOCK_ICON_SIZE, 40);
  assert.deepEqual(normalizeIconSizes(undefined), {
    homeIconSize: DEFAULT_HOME_ICON_SIZE,
    dockIconSize: DEFAULT_DOCK_ICON_SIZE,
  });
  assert.deepEqual(normalizeIconSizes({ homeIconSize: 20, dockIconSize: 100 }), {
    homeIconSize: 40,
    dockIconSize: 64,
  });
  assert.deepEqual(normalizeIconSizes({ homeIconSize: 140, dockIconSize: 10 }), {
    homeIconSize: 96,
    dockIconSize: 32,
  });
  assert.deepEqual(normalizeIconSizes({ homeIconSize: 72.4, dockIconSize: 48.6 }), {
    homeIconSize: 72,
    dockIconSize: 49,
  });
});

test('normalizeCustomDockItems sanitizes custom Dock entries and drops invalid or duplicate IDs', () => {
  const items = normalizeCustomDockItems([
    {
      id: 'custom-dock-docs',
      label: '  Docs  ',
      group: 'apps',
      targetType: 'external',
      href: 'https://docs.example.com',
      badgeText: 'DOCS!',
      hideOnMobile: true,
    },
    {
      id: 'custom-dock-docs',
      label: 'Duplicate ID',
      group: 'apps',
      targetType: 'window',
      windowKind: 'about',
    },
    {
      id: 'app-projects',
      label: 'Collides Built-In',
      group: 'apps',
      targetType: 'window',
      windowKind: 'about',
    },
    {
      id: 'custom-dock-bad-url',
      label: 'Unsafe',
      group: 'social',
      targetType: 'external',
      href: 'javascript:alert(1)',
    },
    {
      id: 'custom-dock-proj',
      label: 'Flagship',
      group: 'apps',
      targetType: 'window',
      windowKind: 'project',
      refId: 'proj-1',
    },
  ]);

  assert.equal(items.length, 2);
  assert.equal(items[0]?.id, 'custom-dock-docs');
  assert.equal(items[0]?.href, 'https://docs.example.com/');
  assert.equal(items[0]?.badgeText, 'DOCS');
  assert.equal(items[0]?.hideOnMobile, true);
  assert.equal(items[1]?.id, 'custom-dock-proj');
  assert.equal(items[1]?.windowKind, 'project');
  assert.equal(items[1]?.refId, 'proj-1');
});

test('normalizeDockConfig handles deletedIds and customItems cleanly without hiding underlying windows', () => {
  const cfg = normalizeDockConfig({
    deletedIds: ['app-credentials', 'not-real-id'],
    hiddenIds: ['app-credentials', 'stack-py'],
    order: ['app-projects', 'custom-dock-resume'],
    customItems: [
      {
        id: 'custom-dock-resume',
        label: 'Resume',
        group: 'apps',
        targetType: 'external',
        href: 'https://example.com/resume.pdf',
      },
    ],
  });

  assert.deepEqual(cfg.deletedIds, ['app-credentials']);
  assert.deepEqual(cfg.hiddenIds, ['stack-py']);
  assert.equal(cfg.order.includes('app-credentials'), false);
  assert.equal(cfg.order.includes('custom-dock-resume'), true);

  const visible = getOrderedVisibleDockIds(cfg);
  assert.equal(visible.includes('app-credentials'), false);
  assert.equal(visible.includes('stack-py'), false);
  assert.equal(visible.includes('custom-dock-resume'), true);

  const deletedMeta = resolveDockItemMeta('app-credentials', cfg);
  assert.equal(deletedMeta?.deleted, true);

  const customMeta = resolveDockItemMeta('custom-dock-resume', cfg);
  assert.equal(customMeta?.isCustom, true);
  assert.equal(customMeta?.href, 'https://example.com/resume.pdf');
});

test('normalizeUiCopy and buildDesktopItems exclude deleted built-in icons while preserving underlying data and restore list', () => {
  const uiCopy = normalizeUiCopy({
    iconSizes: { homeIconSize: 70, dockIconSize: 46 },
    deletedDesktopIds: ['icon-languages', 'unknown-id', 'icon-languages'],
  });
  assert.deepEqual(uiCopy.iconSizes, { homeIconSize: 70, dockIconSize: 46 });
  assert.deepEqual(uiCopy.deletedDesktopIds, ['icon-languages']);

  const modifiedData = applyPortfolioRowsToData(portfolioData, {
    siteSettings: {
      wallpaper_url: DEFAULT_WALLPAPER_URL,
      accent_color: '#1D6DF3',
      icon_overrides: {},
      dock_config: {},
      ui_copy: uiCopy,
    },
  });

  const publicItems = buildDesktopItems(modifiedData);
  const adminItems = buildAllDesktopItemsWithOverrides(modifiedData);
  const deletedBuiltin = buildDeletedBuiltinDesktopItems(modifiedData);

  assert.equal(publicItems.some((i) => i.id === 'icon-languages'), false);
  assert.equal(adminItems.some((i) => i.id === 'icon-languages'), false);
  assert.equal(deletedBuiltin.length, 1);
  assert.equal(deletedBuiltin[0]?.id, 'icon-languages');
  // Underlying portfolio language records stay completely untouched
  assert.equal(modifiedData.signals.languages.length, portfolioData.signals.languages.length);
});

test('normalizeIconOverrides and buildDesktopItems sanitize and propagate window videoUrl safely', () => {
  const overrides = normalizeIconOverrides({
    'icon-about': {
      videoUrl: 'https://cdn.example.com/intro.mp4',
    },
    'icon-toolkit': {
      videoUrl: 'javascript:alert(1)',
    },
    'custom-demo': {
      label: 'DEMO',
      isCustom: true,
      targetType: 'window',
      windowKind: 'about',
      videoUrl: '/assets/demo.webm',
      order: 20,
    },
    'custom-link': {
      label: 'EXT',
      isCustom: true,
      targetType: 'external',
      href: 'https://example.com',
      videoUrl: 'https://cdn.example.com/should-not-apply.mp4',
      order: 21,
    },
  });

  assert.equal(overrides['icon-about']?.videoUrl, 'https://cdn.example.com/intro.mp4');
  assert.equal(overrides['icon-toolkit']?.videoUrl, undefined);
  assert.equal(overrides['custom-demo']?.videoUrl, '/assets/demo.webm');

  const modifiedData = applyPortfolioRowsToData(portfolioData, {
    siteSettings: {
      wallpaper_url: DEFAULT_WALLPAPER_URL,
      accent_color: '#1D6DF3',
      icon_overrides: overrides,
      dock_config: {},
      ui_copy: {},
    },
  });

  const publicItems = buildDesktopItems(modifiedData);
  assert.equal(publicItems.find((i) => i.id === 'icon-about')?.videoUrl, 'https://cdn.example.com/intro.mp4');
  assert.equal(publicItems.find((i) => i.id === 'icon-toolkit')?.videoUrl, undefined);
  assert.equal(publicItems.find((i) => i.id === 'custom-demo')?.videoUrl, '/assets/demo.webm');
  assert.equal(publicItems.find((i) => i.id === 'custom-link')?.videoUrl, undefined);
});

