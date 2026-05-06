import { TABLE_COUNT, isOverlap } from "./db.js";

/** Hétköznap 15–22, hétvége 12–22 (ugyanaz, mint a frontenden). */
export function getOpeningHoursForDateStr(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  const day = d.getDay();
  if (day === 0 || day === 6) return { open: 12, close: 22 };
  return { open: 15, close: 22 };
}

/** B) zóna: 1–4, majd 5–8, majd 9–10 */
export function tableTier(tableId) {
  if (tableId >= 1 && tableId <= 4) return 0;
  if (tableId >= 5 && tableId <= 8) return 1;
  return 2;
}

function bookingEnd(b) {
  return b.start_hour + b.duration;
}

/** Egy asztal adott napra: aktív foglalások idő szerint */
export function getBookingsForTableOnDate(allRows, tableId) {
  return allRows
    .filter((b) => b.table_id === tableId)
    .slice()
    .sort((a, b) => a.start_hour - b.start_hour);
}

/**
 * A) + B) pontozás: kisebb jobb.
 * - gapBefore / gapAfter: üres órák a foglalás előtt/után ugyanazon az asztalon (nyitás–zárás között)
 * - tier: 1–4 előbb, mint 5–8, mint 9–10
 */
export function scoreTableForSlot(tableId, dateRows, startHour, duration, open, close) {
  const newEnd = startHour + duration;
  const rows = getBookingsForTableOnDate(dateRows, tableId);

  let prevEnd = open;
  for (const b of rows) {
    const end = bookingEnd(b);
    if (end <= startHour) prevEnd = Math.max(prevEnd, end);
  }

  let nextStart = close;
  for (const b of rows) {
    if (b.start_hour >= newEnd) nextStart = Math.min(nextStart, b.start_hour);
  }

  const gapBefore = Math.max(0, startHour - prevEnd);
  const gapAfter = Math.max(0, nextStart - newEnd);
  const fragmentation = gapBefore + gapAfter;

  const tier = tableTier(tableId);

  return {
    tableId,
    tier,
    gapBefore,
    gapAfter,
    fragmentation,
    /** összehasonlításhoz: [fragmentation, tier, tableId] */
    sortKey: [fragmentation, tier, tableId],
  };
}

export function compareScores(a, b) {
  for (let i = 0; i < a.sortKey.length; i++) {
    if (a.sortKey[i] !== b.sortKey[i]) return a.sortKey[i] - b.sortKey[i];
  }
  return 0;
}

export function isTableBlocked(inPlaySet, tableId) {
  return inPlaySet.has(tableId);
}

export function hasOverlapOnTable(dateRows, tableId, startHour, duration) {
  return dateRows.some(
    (b) => b.table_id === tableId && isOverlap(startHour, duration, b.start_hour, b.duration)
  );
}

/**
 * Legjobb asztal kiválasztása.
 * @param {number|undefined|null} preferredTableId – admin kérés; csak ha szabad és nem in_play.
 */
export function pickBestTable({ dateRows, inPlaySet, startHour, duration, open, close, preferredTableId }) {
  const candidates = [];

  for (let tableId = 1; tableId <= TABLE_COUNT; tableId++) {
    if (isTableBlocked(inPlaySet, tableId)) continue;
    if (hasOverlapOnTable(dateRows, tableId, startHour, duration)) continue;
    candidates.push(scoreTableForSlot(tableId, dateRows, startHour, duration, open, close));
  }

  if (candidates.length === 0) return null;

  if (preferredTableId != null) {
    const pref = Number(preferredTableId);
    if (Number.isFinite(pref) && pref >= 1 && pref <= TABLE_COUNT) {
      const ok = candidates.find((c) => c.tableId === pref);
      if (ok) return ok;
    }
  }

  return candidates.slice().sort(compareScores)[0];
}

export function suggestTables({ dateRows, inPlaySet, startHour, duration, open, close, limit = 3 }) {
  const candidates = [];
  for (let tableId = 1; tableId <= TABLE_COUNT; tableId++) {
    if (isTableBlocked(inPlaySet, tableId)) continue;
    if (hasOverlapOnTable(dateRows, tableId, startHour, duration)) continue;
    candidates.push(scoreTableForSlot(tableId, dateRows, startHour, duration, open, close));
  }
  return candidates.sort(compareScores).slice(0, limit);
}
