import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const apiRoot = path.resolve(__dirname, '../..');

function resolveSqlitePath(): string {
  const rawUrl = process.env.DATABASE_URL || 'file:./data/pinnaclestride.db';
  const stripped = rawUrl.startsWith('file:') ? rawUrl.slice(5) : rawUrl;
  return path.isAbsolute(stripped) ? stripped : path.resolve(apiRoot, stripped);
}

const dbFilePath = resolveSqlitePath();
fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

export const sqlite: Database.Database = new Database(dbFilePath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

export function checkDatabaseReady(): { ready: boolean; error?: string } {
  try {
    sqlite.prepare('SELECT 1').get();
    return { ready: true };
  } catch (err) {
    return {
      ready: false,
      error: err instanceof Error ? err.message : 'SQLite connection check failed',
    };
  }
}

export function isDatabaseSchemaReady(): boolean {
  try {
    const row = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
      .get();
    return Boolean(row);
  } catch {
    return false;
  }
}
