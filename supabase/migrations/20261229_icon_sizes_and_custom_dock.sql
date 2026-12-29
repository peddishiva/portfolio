-- Safe, idempotent, non-destructive migration for:
--   1. Admin-controlled Home-Screen & Dock icon sizes
--   2. Permanently deleted built-in Home-Screen icon tracking (distinct from Hide/Show)
--   3. Custom Dock app icons & deleted built-in Dock icon tracking
--
-- Note: Existing public.site_settings JSONB columns (`icon_overrides`, `dock_config`,
-- `ui_copy`) already store all of these fields without altering or dropping any columns
-- or existing portfolio records. Run this script in Supabase SQL Editor only to verify
-- table defaults, RLS policies, and the default settings row are safely in place.

CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  wallpaper_url TEXT,
  resume_url TEXT,
  accent_color TEXT DEFAULT '#1D6DF3',
  icon_overrides JSONB NOT NULL DEFAULT '{}'::jsonb,
  dock_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ui_copy JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure default row exists without overwriting any existing admin preferences
INSERT INTO public.site_settings (id, wallpaper_url, accent_color)
VALUES ('default', '/assets/aistudio/left_view_a3c56bf9.png', '#1D6DF3')
ON CONFLICT (id) DO NOTHING;

-- Backfill safe default JSONB keys only if missing (never overwrites saved values)
UPDATE public.site_settings
SET
  dock_config = jsonb_strip_nulls(
    COALESCE(dock_config, '{}'::jsonb)
    || CASE
         WHEN jsonb_typeof(dock_config -> 'deletedIds') = 'array' THEN '{}'::jsonb
         ELSE '{"deletedIds":[]}'::jsonb
       END
    || CASE
         WHEN jsonb_typeof(dock_config -> 'customItems') = 'array' THEN '{}'::jsonb
         ELSE '{"customItems":[]}'::jsonb
       END
  ),
  ui_copy = COALESCE(ui_copy, '{}'::jsonb),
  updated_at = NOW()
WHERE id = 'default'
  AND (
    jsonb_typeof(dock_config -> 'deletedIds') IS DISTINCT FROM 'array'
    OR jsonb_typeof(dock_config -> 'customItems') IS DISTINCT FROM 'array'
  );

-- Re-confirm strict RLS (public read, authenticated admin-only writes via public.is_admin())
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
  ON public.site_settings
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin manage site_settings" ON public.site_settings;
CREATE POLICY "Admin manage site_settings"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
