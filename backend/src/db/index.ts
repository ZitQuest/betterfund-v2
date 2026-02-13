import { Pool } from 'pg';
import { config } from '../utils/config';

export const pool = new Pool({
  connectionString: config.databaseUrl,
});

export async function query(text: string, params?: (string | number | boolean | null)[]) {
  const client = await pool.connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
}
