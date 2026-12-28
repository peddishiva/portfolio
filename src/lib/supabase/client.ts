import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseConfigStatus, isValidSupabaseConfig } from './config';

let cachedClient: any = null;

export function getSupabaseEnv() {
  const url =
    (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SUPABASE_URL) ||
    '';
  const key =
    (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    '';
  return { url, key };
}

export function getSupabaseBrowserStatus() {
  const { url, key } = getSupabaseEnv();
  return getSupabaseConfigStatus(url, key);
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseEnv();
  return isValidSupabaseConfig(url, key);
}

export function createClient(): any {
  if (cachedClient) return cachedClient;

  if (!isSupabaseConfigured()) {
    return null;
  }

  const { url, key } = getSupabaseEnv();
  cachedClient = createBrowserClient(url, key);
  return cachedClient;
}
