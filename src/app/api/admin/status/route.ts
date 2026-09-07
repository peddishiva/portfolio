import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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
  'admin_users',
];

export async function GET() {
  try {
    const supabase = await createClient();

    if (!supabase) {
      return NextResponse.json({
        configured: false,
        allTablesReady: false,
        readyTablesCount: 0,
        totalTables: EXPECTED_TABLES.length,
        tables: Object.fromEntries(EXPECTED_TABLES.map((t) => [t, false])),
        migrationSql: '',
      });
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
      {
        configured: false,
        allTablesReady: false,
        readyTablesCount: 0,
        totalTables: EXPECTED_TABLES.length,
        tables: Object.fromEntries(EXPECTED_TABLES.map((t) => [t, false])),
        migrationSql: '',
      },
      { status: 500 }
    );
  }
}
