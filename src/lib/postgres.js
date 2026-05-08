import { Pool } from 'pg';

let pool;

if (!global._pgPool) {
  global._pgPool = new Pool({
    connectionString: process.env.POSTGRES_URI,
    ssl: { rejectUnauthorized: false }
  });
}

pool = global._pgPool;

// Helper to ensure table exists
export const initDB = async () => {
  try {
    const client = await pool.connect();
    await client.query(`
      CREATE TABLE IF NOT EXISTS kv_store (
        key VARCHAR(255) PRIMARY KEY,
        value JSONB NOT NULL
      );
    `);
    client.release();
  } catch (err) {
    console.warn('PostgreSQL Init Warning: DB unavailable. Reason:', err.message);
  }
};

export default pool;
