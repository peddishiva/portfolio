import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyAdminUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const EXPECTED_TABLES = [
  'profiles',
  'education',
  'skills',
  'projects',
  'experience',
  'leadership',
  'certifications',
  'achievements',
  'languages',
  'status_items',
  'site_settings',
  'admin_users',
];

export async function GET() {
  try {
    const authResult = await verifyAdminUser();

    if (!authResult.isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized: Authentication required.' },
        { status: 401 }
      );
    }

    if (!authResult.isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden: Administrator privileges required.' },
        { status: 403 }
      );
    }

    const supabase = await createClient();

    if (!supabase) {
      return NextResponse.json(
        { error: 'Database service unavailable.' },
        { status: 503 }
      );
    }

    const tableStatuses: Record<string, boolean> = {};

    await Promise.all(
      EXPECTED_TABLES.map(async (table) => {
        try {
          const { error } = await supabase.from(table).select('id', { count: 'exact', head: true });
          tableStatuses[table] = !error;
        } catch {
          tableStatuses[table] = false;
        }
      })
    );

    const readyCount = Object.values(tableStatuses).filter(Boolean).length;
    const allReady = readyCount === EXPECTED_TABLES.length;

    return NextResponse.json({
      configured: true,
      allTablesReady: allReady,
      readyTablesCount: readyCount,
      totalTables: EXPECTED_TABLES.length,
      tables: tableStatuses,
      migrationSql: '',
    });
  } catch (error) {
    console.error('Error in /api/admin/status:', error);
    return NextResponse.json(
      { error: 'Internal server error processing status request.' },
      { status: 500 }
    );
  }
}
