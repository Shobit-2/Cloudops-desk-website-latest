import postgres from 'postgres';
import { SCHEMA } from './schema.js';

let sql = null;
let ready = null;

export function db() {
  if (!sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    sql = postgres(url, { max: 1, idle_timeout: 20, prepare: false, ssl: local ? false : 'require', onnotice: () => {} });
  }
  return sql;
}

// Creates tables on first use in each function instance (statements are idempotent).
export async function ensureSchema() {
  if (!ready) {
    ready = db().unsafe(SCHEMA).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

export const dbConfigured = () => Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
