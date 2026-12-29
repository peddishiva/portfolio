-- Safe, idempotent, non-destructive migration for Portfolio UI & Media CMS controls.
-- Preserves all existing tables, rows, and admin RLS policies.

-- 1. Optional screenshot / thumbnail URL for projects (safe nullable column)
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 2. Single-row site_settings table for safe visual & UI controls
--    (wallpaper, resume PDF URL, allowlisted accent color, desktop icon overrides,
--     dock order/visibility, and editable section/window headlines).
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

-- Seed default row safely if absent (never overwrites existing admin changes)
INSERT INTO public.site_settings (id, wallpaper_url, accent_color)
VALUES ('default', '/assets/aistudio/left_view_a3c56bf9.png', '#1D6DF3')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS and grant public read + admin-only writes via existing public.is_admin() helper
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

-- 3. Public Storage bucket for portfolio assets (wallpaper, icons, project screenshots, resume PDF)
--    If your project restricts SQL writes to storage.buckets, create the public bucket
--    named "portfolio-assets" in Supabase Dashboard -> Storage with 10 MB file limit.
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES (
    'portfolio-assets',
    'portfolio-assets',
    true,
    10485760,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf']
  )
  ON CONFLICT (id) DO NOTHING;
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'Create bucket portfolio-assets manually in Supabase Storage Dashboard.';
END $$;

-- Idempotent Storage object policies (public read; authenticated admins upload/update/delete)
DROP POLICY IF EXISTS "Public read portfolio-assets" ON storage.objects;
CREATE POLICY "Public read portfolio-assets"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Admin insert portfolio-assets" ON storage.objects;
CREATE POLICY "Admin insert portfolio-assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admin update portfolio-assets" ON storage.objects;
CREATE POLICY "Admin update portfolio-assets"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admin delete portfolio-assets" ON storage.objects;
CREATE POLICY "Admin delete portfolio-assets"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-assets' AND public.is_admin());
