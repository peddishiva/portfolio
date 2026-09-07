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

export function createClient(): any {
  if (cachedClient) return cachedClient;

  const { url, key } = getSupabaseEnv();

  if (!url || !key) {
    // Return a fallback client when environment variables are not configured yet
    cachedClient = createBrowserClient(
      'https://placeholder.supabase.co',
      'placeholder-anon-key'
    );
    return cachedClient;
  }

  cachedClient = createBrowserClient(url, key);
  return cachedClient;
}
