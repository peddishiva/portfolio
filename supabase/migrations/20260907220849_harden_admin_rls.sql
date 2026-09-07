-- Harden the RLS helper used by all admin policies. The function reads only
-- the current caller's membership and cannot be redirected through search_path.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- A signed-in owner may create only their own initial admin membership. This
-- bootstraps the already-created Supabase Auth account without making any
-- content table publicly writable or granting access to other users.
CREATE POLICY "Portfolio owner can bootstrap own admin access"
  ON public.admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (SELECT auth.jwt() ->> 'email') = 'peddishiva63@gmail.com'
  );

-- Use a scalar subquery so PostgreSQL evaluates the membership check once per
-- statement rather than once per affected row.
DROP POLICY IF EXISTS "Admin manage projects" ON public.projects;
CREATE POLICY "Admin manage projects"
  ON public.projects FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
