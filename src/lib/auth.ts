import { createClient } from './supabase/server';

export interface AdminAuthResult {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: {
    id: string;
    email?: string;
  } | null;
  error?: string;
}

export async function verifyAdminUser(): Promise<AdminAuthResult> {
  const supabase = await createClient();

  if (!supabase) {
    return {
      isAuthenticated: false,
      isAdmin: false,
      user: null,
      error: 'Supabase credentials not configured',
    };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      isAuthenticated: false,
      isAdmin: false,
      user: null,
      error: userError?.message || 'Not authenticated',
    };
  }

  // Verify that user exists in admin_users table
  const { data: adminRecord, error: adminError } = await supabase
    .from('admin_users')
    .select('id, user_id')
    .eq('user_id', user.id)
    .single();

  if (adminError || !adminRecord) {
    return {
      isAuthenticated: true,
      isAdmin: false,
      user: {
        id: user.id,
        email: user.email,
      },
      error: 'User is authenticated but not authorized as an administrator',
    };
  }

  return {
    isAuthenticated: true,
    isAdmin: true,
    user: {
      id: user.id,
      email: user.email,
    },
  };
}
