/**
 * Párhuzamos stressz: külön Node folyamat nyitja ugyanazt a DB fájlt,
 * és egy handleBooking hívást futtat (BEGIN IMMEDIATE a szülő logikában).
 * argv: [node, thisfile, dbPath, base64(JSON payload)]
 */
import Database from "better-sqlite3";
import { applyBookingSchema } from "./db.js";
import { handleBooking } from "./bookingHandlers.js";

const dbPath = process.argv[2];
const b64 = process.argv[3];
if (!dbPath || !b64) {
  console.error(JSON.stringify({ ok: false, error: "missing_args" }));
  process.exit(2);
}

let payload;
try {
  payload = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
} catch {
  console.error(JSON.stringify({ ok: false, error: "bad_payload" }));
  process.exit(2);
}

const db = new Database(dbPath);
applyBookingSchema(db);

try {
  const out = handleBooking(db, payload);
  console.log(JSON.stringify(out));
} catch (e) {
  console.log(JSON.stringify({ ok: false, error: String(e?.message || e) }));
}

db.close();
