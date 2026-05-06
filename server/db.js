import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "bookings.db");

/** Fájl- vagy :memory: adatbázison is futtatható (tesztekhez). */
export function applyBookingSchema(db) {
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      table_id INTEGER NOT NULL CHECK (table_id >= 1 AND table_id <= 10),
      date TEXT NOT NULL, -- yyyy-MM-dd
      start_hour INTEGER NOT NULL CHECK (start_hour >= 0 AND start_hour <= 23),
      duration INTEGER NOT NULL CHECK (duration >= 1 AND duration <= 5),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','cancelled','completed')),
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings(date, status);
    CREATE INDEX IF NOT EXISTS idx_bookings_table_date ON bookings(table_id, date);

    CREATE TABLE IF NOT EXISTS table_state (
      table_id INTEGER PRIMARY KEY CHECK (table_id >= 1 AND table_id <= 10),
      in_play INTEGER NOT NULL DEFAULT 0 CHECK (in_play IN (0, 1))
    );
  `);

  const insertState = db.prepare(
    "INSERT OR IGNORE INTO table_state (table_id, in_play) VALUES (?, 0)"
  );
  for (let t = 1; t <= 10; t++) insertState.run(t);
}

export function openDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  applyBookingSchema(db);
  return db;
}

export const TABLE_COUNT = 10;

export function isOverlap(aStart, aDur, bStart, bDur) {
  return aStart < bStart + bDur && aStart + aDur > bStart;
}

