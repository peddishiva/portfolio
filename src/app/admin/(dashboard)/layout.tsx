import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminNav } from './AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  let userEmail = 'peddishiva63@gmail.com';

  if (!supabase) {
    redirect('/admin/login?error=configuration');
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Verify user is in admin_users
  const { data: adminRecord } = await supabase
    .from('admin_users')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!adminRecord) {
    redirect('/admin/login?error=unauthorized');
  }

  userEmail = user.email || userEmail;

  return <AdminNav userEmail={userEmail}>{children}</AdminNav>;
}
