#!/usr/bin/env node
/**
 * Keep-alive ping for the Supabase free plan.
 *
 * Supabase pauses Free plan projects that get too little *database* activity over a
 * 7-day window. `/auth/v1/health` does not touch the database, so it does not count.
 * This script runs real PostgREST queries against the content tables, which do.
 *
 * Used by `.github/workflows/keep-alive.yml` (every 6 hours) and runnable by hand:
 *   npm run keepalive
 *
 * Env (first one found wins, `.env` is read for local runs):
 *   SUPABASE_URL / VITE_SUPABASE_URL
 *   SUPABASE_ANON_KEY / VITE_SUPABASE_ANON_KEY
 */
import { existsSync, readFileSync } from 'node:fs';

const TABLES = ['layouts', 'stickers', 'paper'];
const ATTEMPTS = 3;
const TIMEOUT_MS = 30_000;

function loadEnv(file = '.env') {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    const [, name, raw] = match;
    const value = raw.replace(/\s+#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[name] === undefined) process.env[name] = value;
  }
}

loadEnv();

const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const key = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();

if (!url || !key) {
  console.error('Missing Supabase credentials: set SUPABASE_URL and SUPABASE_ANON_KEY (or VITE_* in .env).');
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function ping(table) {
  let last = 'no response';
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const response = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      last = `HTTP ${response.status}`;
      if (response.ok) {
        console.log(`ok   ${table} -> ${last}`);
        return true;
      }
    } catch (error) {
      last = error.name === 'TimeoutError' ? `timeout after ${TIMEOUT_MS}ms` : error.message;
    }
    console.log(`retry ${table} attempt ${attempt}/${ATTEMPTS} -> ${last}`);
    if (attempt < ATTEMPTS) await sleep(attempt * 5_000);
  }
  console.log(`FAIL ${table} -> ${last}`);
  return false;
}

let alive = 0;
for (const table of TABLES) {
  if (await ping(table)) alive++;
}

if (alive === 0) {
  console.error(`No query reached the database at ${url} — the project is probably paused. Restore it at https://supabase.com/dashboard/project/_`);
  process.exit(1);
}
console.log(`${alive}/${TABLES.length} queries reached the database at ${url}.`);
if (alive < TABLES.length) {
  console.log('::warning::Some tables failed — check the logs above.');
  process.exitCode = 0;
}
