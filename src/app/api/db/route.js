import pool, { initDB } from '../../../lib/postgres';
import { NextResponse } from 'next/server';

let dbInitialized = false;

const ensureDB = async () => {
  if (!dbInitialized) {
    await initDB();
    dbInitialized = true;
  }
};

export async function POST(req) {
  try {
    await ensureDB();
    const { action, key, value } = await req.json();

    if (action === 'set') {
      const query = `
        INSERT INTO kv_store (key, value)
        VALUES ($1, $2)
        ON CONFLICT (key) DO UPDATE
        SET value = EXCLUDED.value;
      `;
      await pool.query(query, [key, JSON.stringify(value)]);
      return NextResponse.json({ success: true });
    } else if (action === 'remove') {
      const query = `DELETE FROM kv_store WHERE key = $1;`;
      await pool.query(query, [key]);
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    console.warn(`[DB POST] DB unavailable, proceeding with ephemeral state.`);
    return NextResponse.json({ success: false });
  }
}

export async function GET(req) {
  try {
    await ensureDB();
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key');
    
    if (!key) {
      return NextResponse.json({ error: 'Missing key parameter' }, { status: 400 });
    }

    const query = `SELECT value FROM kv_store WHERE key = $1;`;
    const res = await pool.query(query, [key]);

    if (res.rows.length > 0) {
      return NextResponse.json({ value: res.rows[0].value });
    } else {
      return NextResponse.json({ value: null });
    }
  } catch (err) {
    console.warn(`[DB GET] DB unavailable, returning null for key.`);
    return NextResponse.json({ value: null });
  }
}
