const PLACEHOLDER_URL_MARKERS = [
  'placeholder.supabase.co',
  'your-project.supabase.co',
  'example.supabase.co',
  'your-supabase-url',
];

const PLACEHOLDER_KEY_MARKERS = [
  'placeholder-anon-key',
  'your-anon-key',
  'your_supabase_anon_key',
  'your-service-role-key',
];

export function getSupabaseConfigStatus(
  rawUrl?: string | null,
  rawKey?: string | null
): { configured: boolean; reason?: 'missing' | 'placeholder' | 'invalid-url' } {
  const url = (rawUrl || '').trim();
  const key = (rawKey || '').trim();

  if (!url || !key) {
    return { configured: false, reason: 'missing' };
  }

  const lowerUrl = url.toLowerCase();
  const lowerKey = key.toLowerCase();

  if (
    PLACEHOLDER_URL_MARKERS.some((marker) => lowerUrl.includes(marker)) ||
    PLACEHOLDER_KEY_MARKERS.some((marker) => lowerKey.includes(marker))
  ) {
    return { configured: false, reason: 'placeholder' };
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { configured: false, reason: 'invalid-url' };
    }
  } catch {
    return { configured: false, reason: 'invalid-url' };
  }

  return { configured: true };
}

export function isValidSupabaseConfig(
  rawUrl?: string | null,
  rawKey?: string | null
): boolean {
  return getSupabaseConfigStatus(rawUrl, rawKey).configured;
}
