import test from 'node:test';
import assert from 'node:assert/strict';
import { getSupabaseConfigStatus, isValidSupabaseConfig } from './config';

test('rejects missing, placeholder, and invalid Supabase configs', () => {
  assert.deepEqual(getSupabaseConfigStatus('', ''), { configured: false, reason: 'missing' });
  assert.deepEqual(
    getSupabaseConfigStatus('https://your-project.supabase.co', 'real-looking-anon-key'),
    { configured: false, reason: 'placeholder' }
  );
  assert.deepEqual(
    getSupabaseConfigStatus('https://placeholder.supabase.co', 'abc'),
    { configured: false, reason: 'placeholder' }
  );
  assert.deepEqual(
    getSupabaseConfigStatus('https://abcxyz.supabase.co', 'your-anon-key-here'),
    { configured: false, reason: 'placeholder' }
  );
  assert.deepEqual(
    getSupabaseConfigStatus('not-a-url', 'abc123'),
    { configured: false, reason: 'invalid-url' }
  );
  assert.equal(isValidSupabaseConfig('https://your-project.supabase.co', 'abc'), false);
});

test('accepts real Supabase https URL and non-placeholder key', () => {
  assert.deepEqual(
    getSupabaseConfigStatus('https://abcdef123456.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test'),
    { configured: true }
  );
  assert.equal(
    isValidSupabaseConfig('https://abcdef123456.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test'),
    true
  );
});
