import { newId } from "./auth.js";
import {
  getOpeningHoursForDateStr,
  hasOverlapOnTable,
  isTableBlocked,
  pickBestTable,
  suggestTables,
} from "./bookingLogic.js";

function normalizeDate(dateStr) {
  if (typeof dateStr !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  return dateStr;
}

function clampInt(n, min, max) {
  const x = Number(n);
  if (!Number.isFinite(x)) return null;
  const i = Math.trunc(x);
  if (i < min || i > max) return null;
  return i;
}

function loadDateRows(db, date) {
  return db
    .prepare(
      `SELECT table_id, start_hour, duration
       FROM bookings
       WHERE date = ? AND status IN ('pending','confirmed')`
    )
    .all(date);
}

function loadInPlaySet(db) {
  const rows = db.prepare(`SELECT table_id FROM table_state WHERE in_play = 1`).all();
  return new Set(rows.map((r) => r.table_id));
}

/**
 * Admin javaslatok (olvasás, nem kell zárolás).
 */
export function getBookingSuggestions(db, { date, startHour, duration }) {
  const d = normalizeDate(date);
  const sh = clampInt(startHour, 0, 23);
  const dur = clampInt(duration, 1, 5);
  if (!d || sh === null || dur === null) return { error: "invalid_input" };

  const { open, close } = getOpeningHoursForDateStr(d);
  if (sh < open || sh + dur > close) return { error: "outside_opening_hours" };

  const rows = loadDateRows(db, d);
  const inPlay = loadInPlaySet(db);
  const suggestions = suggestTables({
    dateRows: rows,
    inPlaySet: inPlay,
    startHour: sh,
    duration: dur,
    open,
    close,
    limit: 3,
  });

  return { ok: true, suggestions };
}

/**
 * Foglalás kezelése: pesszimista zárolás (BEGIN IMMEDIATE) + legjobb asztal.
 * @returns {{ ok:true, booking }} | { error: string, status?: number }
 */
export function handleBooking(
  db,
  {
    date,
    startHour,
    duration,
    name,
    email,
    phone,
    preferredTableId,
    requireEmail,
    enforcePastCheck,
  }
) {
  const d = normalizeDate(date);
  const sh = clampInt(startHour, 0, 23);
  const dur = clampInt(duration, 1, 5);
  const nameTrim = String(name || "").trim().slice(0, 100);
  const emailTrim = String(email || "").trim().slice(0, 255);
  const phoneTrim = String(phone || "").trim().slice(0, 20);

  if (!d || sh === null || dur === null || !nameTrim || !phoneTrim) {
    return { error: "invalid_input", status: 400 };
  }
  if (requireEmail) {
    if (!emailTrim) return { error: "invalid_input", status: 400 };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      return { error: "invalid_email", status: 400 };
    }
  } else if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
    return { error: "invalid_email", status: 400 };
  }

  const { open, close } = getOpeningHoursForDateStr(d);
  if (sh < open || sh + dur > close) {
    return { error: "outside_opening_hours", status: 400 };
  }

  if (enforcePastCheck) {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (d === todayStr) {
      const nowHour = new Date().getHours();
      if (sh < nowHour) return { error: "past_time", status: 400 };
    }
  }

  const id = newId();
  const createdAt = new Date().toISOString();
  const emailToStore = emailTrim;

  const prefDefined =
    preferredTableId !== null && preferredTableId !== undefined && preferredTableId !== "";

  const tx = db.transaction(() => {
    const rows = loadDateRows(db, d);
    const inPlay = loadInPlaySet(db);

    if (prefDefined) {
      const pref = Number(preferredTableId);
      if (!Number.isFinite(pref) || pref < 1 || pref > 10) {
        throw Object.assign(new Error("invalid_preferred_table"), { code: "APP" });
      }
      if (isTableBlocked(inPlay, pref) || hasOverlapOnTable(rows, pref, sh, dur)) {
        throw Object.assign(new Error("invalid_preferred_table"), { code: "APP" });
      }
    }

    const best = pickBestTable({
      dateRows: rows,
      inPlaySet: inPlay,
      startHour: sh,
      duration: dur,
      open,
      close,
      preferredTableId: prefDefined ? Number(preferredTableId) : undefined,
    });

    if (!best) {
      throw Object.assign(new Error("no_table_available"), { code: "APP" });
    }

    db.prepare(
      `INSERT INTO bookings
       (id, table_id, date, start_hour, duration, name, email, phone, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`
    ).run(id, best.tableId, d, sh, dur, nameTrim, emailToStore, phoneTrim, createdAt);

    return {
      id,
      tableId: best.tableId,
      date: d,
      startHour: sh,
      duration: dur,
      name: nameTrim,
      email: emailToStore,
      phone: phoneTrim,
      status: "confirmed",
      createdAt,
    };
  });

  try {
    const booking = tx.immediate();
    return { ok: true, booking };
  } catch (e) {
    if (e && e.message === "no_table_available") {
      return { error: "no_table_available", status: 409 };
    }
    if (e && e.message === "invalid_preferred_table") {
      return { error: "invalid_preferred_table", status: 400 };
    }
    throw e;
  }
}
