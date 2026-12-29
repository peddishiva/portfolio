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

-- One-time bootstrap check: allows the initial admin row to be inserted ONLY
-- when no admin exists yet and the caller is the confirmed portfolio owner.
-- Using SECURITY DEFINER avoids recursive RLS lookups on public.admin_users.
CREATE OR REPLACE FUNCTION public.can_bootstrap_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT
    NOT EXISTS (SELECT 1 FROM public.admin_users)
    AND EXISTS (
      SELECT 1
      FROM auth.users u
      WHERE u.id = (SELECT auth.uid())
        AND lower(COALESCE(u.email, '')) = 'peddishiva63@gmail.com'
        AND u.email_confirmed_at IS NOT NULL
    );
$$;

REVOKE ALL ON FUNCTION public.can_bootstrap_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_bootstrap_admin() TO authenticated;

-- A verified signed-in owner may create only their own initial admin membership
-- once (while admin_users is empty). After the first admin row exists, this
-- policy blocks further client-side inserts automatically.
DROP POLICY IF EXISTS "Portfolio owner can bootstrap own admin access" ON public.admin_users;
CREATE POLICY "Portfolio owner can bootstrap own admin access"
  ON public.admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (SELECT public.can_bootstrap_admin())
  );

-- Use a scalar subquery so PostgreSQL evaluates the membership check once per
-- statement rather than once per affected row.
DROP POLICY IF EXISTS "Admin manage projects" ON public.projects;
CREATE POLICY "Admin manage projects"
  ON public.projects FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
