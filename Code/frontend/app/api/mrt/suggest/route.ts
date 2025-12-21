import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db-pool';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || '';

  if (!query || query.length < 2) {
    return NextResponse.json({ stations: [] });
  }

  try {
    const connection = await pool.getConnection();
    try {
      // Escape LIKE special characters to prevent injection
      const escapedQuery = query.replace(/[\\%_]/g, '\\$&');
      const [rows] = await connection.execute(
        `SELECT DISTINCT station_name FROM mrt_exits WHERE station_name LIKE ? ESCAPE '\\\\' ORDER BY station_name LIMIT 10`,
        [`%${escapedQuery}%`]
      );
      const stations = (rows as any[]).map(row => row.station_name);
      return NextResponse.json({ stations });
    } finally {
      connection.release();
    }
  } catch (error) {
    return NextResponse.json({ stations: [], error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
