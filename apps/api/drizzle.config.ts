import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'drizzle-kit';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const rawUrl = process.env.DATABASE_URL || 'file:./data/pinnaclestride.db';
const dbPath = rawUrl.startsWith('file:') ? rawUrl.slice(5) : rawUrl;
const resolvedPath = path.isAbsolute(dbPath) ? dbPath : path.resolve(__dirname, dbPath);

fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: resolvedPath,
  },
});
