import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
const DB_DIR = path.join(ROOT, 'data');
export const DB_PATH = process.env.CAR_DB || path.join(DB_DIR, 'carrent.db');

fs.mkdirSync(DB_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('admin','agent','client')),
  job_title TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', photo TEXT NOT NULL DEFAULT '',
  staff_id INTEGER, customer_id INTEGER
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL, branch TEXT NOT NULL, photo TEXT NOT NULL DEFAULT '', hired_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL, photo TEXT NOT NULL DEFAULT '', license_no TEXT NOT NULL, since TEXT NOT NULL,
  tier TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'نشط'
);
CREATE TABLE IF NOT EXISTS cars (
  id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, brand TEXT NOT NULL, model TEXT NOT NULL,
  category TEXT NOT NULL, year INTEGER NOT NULL, plate TEXT NOT NULL, color TEXT NOT NULL,
  gearbox TEXT NOT NULL, seats INTEGER NOT NULL, day_rate REAL NOT NULL, branch TEXT NOT NULL,
  city TEXT NOT NULL, status TEXT NOT NULL, km INTEGER NOT NULL, fuel TEXT NOT NULL,
  photo TEXT NOT NULL, note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, car_id INTEGER NOT NULL REFERENCES cars(id),
  customer_id INTEGER NOT NULL REFERENCES customers(id), staff_id INTEGER NOT NULL REFERENCES staff(id),
  pickup_day TEXT NOT NULL, return_day TEXT NOT NULL, days INTEGER NOT NULL, day_rate REAL NOT NULL,
  total REAL NOT NULL, deposit REAL NOT NULL, pickup_branch TEXT NOT NULL, return_branch TEXT NOT NULL,
  status TEXT NOT NULL, created_at TEXT NOT NULL, note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, booking_id INTEGER NOT NULL REFERENCES bookings(id),
  customer_id INTEGER NOT NULL REFERENCES customers(id), car_id INTEGER NOT NULL REFERENCES cars(id),
  start_day TEXT NOT NULL, end_day TEXT NOT NULL, total REAL NOT NULL, deposit REAL NOT NULL,
  status TEXT NOT NULL, signed_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, booking_id INTEGER REFERENCES bookings(id),
  customer_id INTEGER NOT NULL REFERENCES customers(id), kind TEXT NOT NULL, amount REAL NOT NULL,
  day TEXT NOT NULL, method TEXT NOT NULL, status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS inspections (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, booking_id INTEGER REFERENCES bookings(id),
  car_id INTEGER NOT NULL REFERENCES cars(id), staff_id INTEGER NOT NULL REFERENCES staff(id),
  kind TEXT NOT NULL, day TEXT NOT NULL, km INTEGER NOT NULL, fuel TEXT NOT NULL,
  damage TEXT NOT NULL DEFAULT '', status TEXT NOT NULL, note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS maintenance (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, car_id INTEGER NOT NULL REFERENCES cars(id),
  kind TEXT NOT NULL, description TEXT NOT NULL, priority TEXT NOT NULL, status TEXT NOT NULL,
  cost REAL NOT NULL DEFAULT 0, workshop TEXT NOT NULL DEFAULT '', opened_at TEXT NOT NULL, closed_at TEXT
);
CREATE TABLE IF NOT EXISTS pricing (
  id INTEGER PRIMARY KEY, category TEXT NOT NULL UNIQUE, day_rate REAL NOT NULL, week_rate REAL NOT NULL,
  month_rate REAL NOT NULL, deposit REAL NOT NULL, km_limit INTEGER NOT NULL, extra_km REAL NOT NULL
);
`;

export function one(sql, ...params) { return db.prepare(sql).get(...params); }
export function all(sql, ...params) { return db.prepare(sql).all(...params); }
export function run(sql, ...params) { return db.prepare(sql).run(...params); }

export function isSeeded() {
  try {
    const row = one("SELECT name FROM sqlite_master WHERE type='table' AND name='cars'");
    if (!row) return false;
    return one('SELECT count(*) AS n FROM cars').n > 0;
  } catch { return false; }
}

export function createSchema() { db.exec(SCHEMA); }

export function getSetting(key, fallback = '') {
  const row = one('SELECT value FROM settings WHERE key = ?', key);
  return row ? row.value : fallback;
}
export function setSetting(key, value) {
  run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, String(value));
}
