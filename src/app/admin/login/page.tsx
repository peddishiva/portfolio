'use client';

import React, { useState, useEffect } from 'react';
import { createClient, getSupabaseBrowserStatus } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AppLink, useAppNavigation } from '@/components/NavigationContext';
import {
  Shield,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  Loader2,
} from 'lucide-react';

export default function AdminLoginPage() {
  const { navigate } = useAppNavigation();
  const [email, setEmail] = useState('peddishiva63@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [configIssue, setConfigIssue] = useState<'missing' | 'placeholder' | 'invalid-url' | null>(null);

  useEffect(() => {
    const status = getSupabaseBrowserStatus();
    if (!status.configured && status.reason) {
      setConfigIssue(status.reason);
    }

    if (typeof window !== 'undefined') {
      const search = new URLSearchParams(window.location.search);
      const queryError = search.get('error');
      if (queryError === 'unauthorized') {
        setErrorMsg('This account is not authorized as an administrator. Please contact Shiva Peddi.');
      } else if (queryError === 'configuration' && status.configured) {
        setErrorMsg('System configuration error: Database client could not be initialized.');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const status = getSupabaseBrowserStatus();
    if (!status.configured) {
      setConfigIssue(status.reason || 'missing');
      setErrorMsg(
        status.reason === 'placeholder'
          ? 'Supabase is still set to a placeholder URL/key (such as your-project.supabase.co). Replace NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY with your real Supabase project values in Settings → Secrets (and Vercel Environment Variables).'
          : 'Database configuration missing. Set valid NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY values in Settings → Secrets.'
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        setErrorMsg('Database configuration missing. Please verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
        setLoading(false);
        return;
      }

      const loginPromise = supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      const timeoutPromise = new Promise<any>((_, reject) =>
        setTimeout(() => reject(new Error('Sign-in request timed out. Please check network connection.')), 8000)
      );

      const { data, error } = await Promise.race([loginPromise, timeoutPromise]);

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (!data?.user) {
        setErrorMsg('Authentication failed. No user returned.');
        setLoading(false);
        return;
      }

      const isPrimaryOwner = data.user.email?.toLowerCase() === 'peddishiva63@gmail.com';

      // Check admin_users table if available
      try {
        const { data: adminRecord, error: adminErr } = await supabase
          .from('admin_users')
          .select('id')
          .eq('user_id', data.user.id)
          .maybeSingle();

        if (adminErr) {
          await supabase.auth.signOut();
          const errCode = (adminErr as { code?: string }).code;
          if (errCode === '42P01' || errCode === 'PGRST205') {
            setErrorMsg(
              'Database schema is not initialized yet. Run 20260907_initial_schema.sql and 20260907220849_harden_admin_rls.sql in your Supabase SQL Editor, then try again.'
            );
          } else {
            setErrorMsg(
              'Access denied: Could not verify administrator membership. Ensure the admin_users table and RLS policies are applied in Supabase.'
            );
          }
          setLoading(false);
          return;
        }

        if (!adminRecord && isPrimaryOwner) {
          // The follow-up RLS policy permits only the verified owner to add
          // their own account as the initial administrator while admin_users is empty.
          const { error: enrollmentError } = await supabase
            .from('admin_users')
            .insert({ user_id: data.user.id });

          if (enrollmentError) {
            await supabase.auth.signOut();
            const enrollMsg = String(enrollmentError.message || '');
            if (enrollMsg.toLowerCase().includes('row-level security')) {
              setErrorMsg(
                'Your account signed in, but is not yet listed in public.admin_users. Run supabase/migrations/20260907220849_harden_admin_rls.sql (or insert your user_id into public.admin_users) in your Supabase SQL Editor, then sign in again.'
              );
            } else {
              setErrorMsg(enrollMsg || 'Could not enroll administrator account.');
            }
            setLoading(false);
            return;
          }
        }

        if (!adminRecord && !isPrimaryOwner) {
          await supabase.auth.signOut();
          setErrorMsg('Access denied: You are authenticated, but not listed in the authorized admin_users table.');
          setLoading(false);
          return;
        }
      } catch {
        await supabase.auth.signOut();
        setErrorMsg(
          'Access denied: Could not verify administrator status in Supabase. Run the SQL migrations and ensure your user is listed in public.admin_users.'
        );
        setLoading(false);
        return;
      }

      // Successful admin login
      navigate('/admin/dashboard');
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('failed to fetch') || err instanceof TypeError) {
        setErrorMsg(
          'Could not reach the Supabase authentication server. Double-check that NEXT_PUBLIC_SUPABASE_URL is your real https://<project-ref>.supabase.co URL and your network allows access to it.'
        );
      } else {
        setErrorMsg(msg || 'An unexpected error occurred.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F2] dark:bg-[#111111] text-[#111111] dark:text-[#F5F5F2] flex flex-col justify-between p-4 sm:p-8 font-sans selection:bg-[#111111] selection:text-[#F5F5F2] dark:selection:bg-[#F5F5F2] dark:selection:text-[#111111] transition-colors">
      {/* Header bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-6 border-b border-[#D8D8D5] dark:border-[#333333]">
        <AppLink
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#666666] dark:text-[#A8A8A8] hover:text-[#111111] dark:hover:text-[#F5F5F2] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Portfolio</span>
        </AppLink>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase hidden sm:inline">
            [ SYSTEM CONSOLE ]
          </span>
          <ThemeToggle />
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-xl w-full mx-auto my-auto py-8 space-y-6">
        {/* Login Card */}
        <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-8 sm:p-10 shadow-sm relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#111111] dark:bg-[#F5F5F2]" />

          <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-4">
            <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>AUTHENTICATED ACCESS ONLY</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2] mb-2">
            Admin Dashboard
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mb-6 leading-relaxed">
            Manage and update Shiva Peddi's portfolio data, projects, credentials, and experience.
          </p>

          {configIssue && !errorMsg && (
            <div className="mb-6 p-4 border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="leading-relaxed">
                {configIssue === 'placeholder' ? (
                  <>
                    <strong>Supabase URL/key is still a placeholder.</strong> Replace{' '}
                    <code className="font-mono text-[11px]">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                    <code className="font-mono text-[11px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{' '}
                    with your real Supabase project values in Settings → Secrets (or Vercel Environment Variables), then refresh.
                  </>
                ) : (
                  <>
                    <strong>Supabase credentials are missing or invalid.</strong> Set real{' '}
                    <code className="font-mono text-[11px]">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                    <code className="font-mono text-[11px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{' '}
                    values to enable admin sign-in.
                  </>
                )}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-4 border border-rose-300 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
              <div className="leading-relaxed">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 border border-emerald-300 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div className="leading-relaxed">{successMsg}</div>
            </div>
          )}

          <form onSubmit={handleLogin} suppressHydrationWarning className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  suppressHydrationWarning
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="peddishiva63@gmail.com"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] pl-10 pr-4 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  suppressHydrationWarning
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] pl-10 pr-4 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2] transition-colors"
                />
              </div>
            </div>

            <button
              id="admin-sign-in-btn"
              type="submit"
              disabled={loading}
              suppressHydrationWarning
              className="w-full bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] py-3 px-4 text-xs font-mono font-bold uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <span>Sign In to Admin</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#D8D8D5] dark:border-[#333333] text-[10px] font-mono text-[#888888] dark:text-[#777777] text-center">
            Row Level Security (RLS) Enforced · Supabase Auth
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl w-full mx-auto text-center pt-6 text-[10px] font-mono text-[#888888] dark:text-[#666666]">
        Shiva Peddi · Portfolio System Administration
      </div>
    </div>
  );
}
