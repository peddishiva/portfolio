import { createBrowserClient } from '@supabase/ssr';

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

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseEnv();
  return Boolean(
    url &&
    key &&
    !url.includes('placeholder.supabase.co') &&
    key !== 'placeholder-anon-key'
  );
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
