import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db-pool';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || '';

  if (!query || query.length < 2) {
    return NextResponse.json({ towns: [] });
  }

  try {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT DISTINCT town FROM properties WHERE town LIKE ? ORDER BY town LIMIT 10`,
        [`%${query}%`]
      );
      const towns = (rows as any[]).map(row => row.town);
      return NextResponse.json({ towns });
    } finally {
      connection.release();
    }
  } catch (error) {
    return NextResponse.json({ towns: [], error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
