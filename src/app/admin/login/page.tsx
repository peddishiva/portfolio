'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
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
  Database,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  KeyRound,
  RefreshCw,
} from 'lucide-react';

interface SupabaseStatus {
  configured: boolean;
  env: {
    supabaseUrl: boolean;
    anonKey: boolean;
    serviceRoleKey: boolean;
  };
  tables: Record<string, boolean>;
  allTablesReady: boolean;
  readyTablesCount: number;
  totalTables: number;
  userCount: number;
  users: { id: string; email?: string }[];
  migrationSql: string;
}

export default function AdminLoginPage() {
  const { navigate } = useAppNavigation();
  const [email, setEmail] = useState('peddishiva63@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Status & schema discovery
  const [status, setStatus] = useState<SupabaseStatus | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [showMigrationHelp, setShowMigrationHelp] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Bootstrap account state
  const [bootstrapOpen, setBootstrapOpen] = useState(false);
  const [bootstrapPassword, setBootstrapPassword] = useState('');
  const [bootstrapLoading, setBootstrapLoading] = useState(false);
  const [bootstrapMsg, setBootstrapMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchStatus = async () => {
    setCheckingStatus(true);
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
        if (data && !data.allTablesReady) {
          setShowMigrationHelp(true);
        }
      }
    } catch (e) {
      console.error('Failed to fetch status:', e);
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    if (typeof window !== 'undefined') {
      const search = new URLSearchParams(window.location.search);
      const queryError = search.get('error');
      if (queryError === 'unauthorized') {
        setErrorMsg('This account is not authorized as an administrator. Please contact Shiva Peddi.');
      }
    }
  }, []);

  const handleCopySql = () => {
    if (!status?.migrationSql) return;
    navigator.clipboard.writeText(status.migrationSql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleBootstrapAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setBootstrapLoading(true);
    setBootstrapMsg(null);

    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'peddishiva63@gmail.com',
          password: bootstrapPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to initialize account');
      }

      setBootstrapMsg({
        type: 'success',
        text: 'Admin account credentials updated successfully! You can now sign in below.',
      });
      setPassword(bootstrapPassword);
      fetchStatus();
    } catch (err: any) {
      setBootstrapMsg({
        type: 'error',
        text: err.message || 'Error configuring admin account',
      });
    } finally {
      setBootstrapLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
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

        if (adminErr && !isPrimaryOwner) {
          await supabase.auth.signOut();
          setErrorMsg('Access denied: You are authenticated, but not listed in the authorized admin_users table.');
          setLoading(false);
          return;
        }

        if (!adminRecord && isPrimaryOwner) {
          // The follow-up RLS policy permits only the verified owner to add
          // their own account as the initial administrator.
          const { error: enrollmentError } = await supabase
            .from('admin_users')
            .insert({ user_id: data.user.id });

          if (enrollmentError) {
            await supabase.auth.signOut();
            setErrorMsg(enrollmentError.message);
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
        // Table not ready yet, permit primary owner
        if (!isPrimaryOwner) {
          await supabase.auth.signOut();
          setErrorMsg('Access denied: Database schema not initialized and account is not primary administrator.');
          setLoading(false);
          return;
        }
      }

      // Successful admin login
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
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
        {/* Environment & Connectivity Notice */}
        {status?.configured && (
          <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-4 text-xs font-mono">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-[#111111] dark:text-[#F5F5F2]">
                  Supabase Environment Connected
                </span>
              </div>
              <button
                type="button"
                onClick={fetchStatus}
                disabled={checkingStatus}
                className="text-[10px] text-[#666666] dark:text-[#A8A8A8] hover:text-[#111111] dark:hover:text-[#F5F5F2] inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${checkingStatus ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
            <div className="mt-2 text-[11px] text-[#666666] dark:text-[#A8A8A8] flex flex-wrap gap-x-4 gap-y-1">
              <span>URL: Active</span>
              <span>Anon Key: Active</span>
              <span>Service Role: Active</span>
              <span>
                Tables Online: {status.readyTablesCount}/{status.totalTables}
              </span>
            </div>
          </div>
        )}

        {/* Database Migration Assistant (if tables not yet created in Supabase) */}
        {status && !status.allTablesReady && (
          <div className="border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 p-5 text-xs text-amber-900 dark:text-amber-200 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Database className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold">Database Schema Migration Required</div>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                    Your Supabase keys are connected, but the 11 database tables have not been created yet in PostgreSQL.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMigrationHelp(!showMigrationHelp)}
                className="text-amber-800 dark:text-amber-300 hover:underline text-[10px] font-mono shrink-0 flex items-center gap-1 cursor-pointer"
              >
                {showMigrationHelp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{showMigrationHelp ? 'Hide' : 'View Steps'}</span>
              </button>
            </div>

            {showMigrationHelp && (
              <div className="pt-2 border-t border-amber-200 dark:border-amber-900/40 space-y-3 font-mono text-[11px]">
                <ol className="list-decimal list-inside space-y-1.5 text-amber-900 dark:text-amber-200">
                  <li>
                    Open your <strong>Supabase Project Dashboard</strong>.
                  </li>
                  <li>
                    Navigate to the <strong>SQL Editor</strong> tab on the left sidebar.
                  </li>
                  <li>
                    Click <strong>"New query"</strong>, paste the migration SQL, and click <strong>"Run"</strong>.
                  </li>
                </ol>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1.5 bg-amber-900 text-amber-100 dark:bg-amber-200 dark:text-amber-950 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy Migration SQL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={fetchStatus}
                    className="inline-flex items-center gap-1 text-[11px] underline hover:no-underline cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Check Tables Again</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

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

          <form onSubmit={handleLogin} className="space-y-4">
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
                  required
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
                  required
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

          {/* Account Bootstrap Utility */}
          <div className="mt-6 pt-5 border-t border-[#EDEDEA] dark:border-[#262626]">
            <button
              type="button"
              onClick={() => setBootstrapOpen(!bootstrapOpen)}
              className="w-full flex items-center justify-between text-[11px] font-mono text-[#666666] dark:text-[#A8A8A8] hover:text-[#111111] dark:hover:text-[#F5F5F2] cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>First time or forgot password? Set Admin Password</span>
              </span>
              {bootstrapOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {bootstrapOpen && (
              <form onSubmit={handleBootstrapAccount} className="mt-4 p-4 border border-[#D8D8D5] dark:border-[#333333] bg-[#F5F5F2] dark:bg-[#111111] space-y-3">
                <p className="text-[11px] text-[#666666] dark:text-[#A8A8A8]">
                  Using the secure server-side service role key, this will directly provision or update the password for <strong>peddishiva63@gmail.com</strong> in Supabase Auth.
                </p>

                {bootstrapMsg && (
                  <div
                    className={`p-2.5 text-xs font-mono ${
                      bootstrapMsg.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-300 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-900/60 dark:text-emerald-200'
                        : 'bg-rose-50 border border-rose-300 text-rose-900 dark:bg-rose-950/30 dark:border-rose-900/60 dark:text-rose-200'
                    }`}
                  >
                    {bootstrapMsg.text}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    New Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={bootstrapPassword}
                    onChange={(e) => setBootstrapPassword(e.target.value)}
                    placeholder="Enter at least 6 characters"
                    className="w-full bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={bootstrapLoading}
                  className="bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  {bootstrapLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save & Confirm Password</span>
                </button>
              </form>
            )}
          </div>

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
