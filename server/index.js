import "dotenv/config";
import express from "express";
import cors from "cors";

import { openDb } from "./db.js";
import { assertAuthConfigured, authMiddleware, login } from "./auth.js";
import { getOpeningHoursForDateStr } from "./bookingLogic.js";
import { getBookingSuggestions, handleBooking } from "./bookingHandlers.js";

const PORT = Number(process.env.API_PORT || 8787);
const ORIGIN = process.env.APP_ORIGIN || "http://localhost:8080";

const db = openDb();
assertAuthConfigured();

const app = express();
app.use(cors({ origin: ORIGIN, credentials: false }));
app.use(express.json({ limit: "32kb" }));

function clampInt(n, min, max) {
  const x = Number(n);
  if (!Number.isFinite(x)) return null;
  const i = Math.trunc(x);
  if (i < min || i > max) return null;
  return i;
}

function normalizeDate(dateStr) {
  if (typeof dateStr !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  return dateStr;
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Public availability: returns occupied slots only (no PII).
app.get("/api/availability", (req, res) => {
  const date = normalizeDate(req.query.date);
  if (!date) return res.status(400).json({ error: "invalid_date" });
  const { open, close } = getOpeningHoursForDateStr(date);
  const rows = db
    .prepare(
      `SELECT table_id, date, start_hour, duration
       FROM bookings
       WHERE date = ? AND status IN ('pending','confirmed')`
    )
    .all(date);
  res.json({
    date,
    open,
    close,
    bookings: rows.map((r) => ({
      tableId: r.table_id,
      date: r.date,
      startHour: r.start_hour,
      duration: r.duration,
    })),
  });
});

// Public booking: BEGIN IMMEDIATE + optimalizált asztal
app.post("/api/bookings", (req, res) => {
  try {
    const out = handleBooking(db, {
      date: req.body?.date,
      startHour: req.body?.startHour,
      duration: req.body?.duration,
      name: req.body?.name,
      email: req.body?.email,
      phone: req.body?.phone,
      preferredTableId: undefined,
      requireEmail: true,
      enforcePastCheck: true,
    });
    if (!out.ok) return res.status(out.status || 400).json({ error: out.error });
    res.status(201).json(out.booking);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

// Admin auth
app.post("/api/admin/login", (req, res) => {
  const username = String(req.body?.username || "");
  const password = String(req.body?.password || "");
  const token = login({ username, password });
  if (!token) return res.status(401).json({ error: "invalid_credentials" });
  res.json({ token });
});

app.get("/api/admin/bookings", authMiddleware, (req, res) => {
  const date = req.query.date ? normalizeDate(req.query.date) : null;
  const search = String(req.query.search || "").trim().toLowerCase();

  let rows;
  if (date) {
    rows = db
      .prepare(`SELECT * FROM bookings WHERE date = ? ORDER BY start_hour ASC, table_id ASC`)
      .all(date);
  } else if (search) {
    rows = db
      .prepare(
        `SELECT * FROM bookings
         WHERE lower(name) LIKE ? OR lower(email) LIKE ? OR phone LIKE ? OR date LIKE ?
         ORDER BY date DESC, start_hour DESC`
      )
      .all(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  } else {
    rows = db.prepare(`SELECT * FROM bookings ORDER BY date DESC, start_hour DESC`).all();
  }

  res.json(
    rows.map((r) => ({
      id: r.id,
      tableId: r.table_id,
      date: r.date,
      startHour: r.start_hour,
      duration: r.duration,
      name: r.name,
      email: r.email,
      phone: r.phone,
      status: r.status,
      createdAt: r.created_at,
    }))
  );
});

app.patch("/api/admin/bookings/:id", authMiddleware, (req, res) => {
  const id = String(req.params.id || "");
  const status = String(req.body?.status || "");
  if (!["pending", "confirmed", "cancelled", "completed"].includes(status)) {
    return res.status(400).json({ error: "invalid_status" });
  }

  const info = db.prepare(`UPDATE bookings SET status = ? WHERE id = ?`).run(status, id);
  if (info.changes === 0) return res.status(404).json({ error: "not_found" });
  res.json({ ok: true });
});

// Admin create booking (phone reservations): atomic insert, email optional.
app.post("/api/admin/bookings", authMiddleware, (req, res) => {
  try {
    const out = handleBooking(db, {
      date: req.body?.date,
      startHour: req.body?.startHour,
      duration: req.body?.duration,
      name: req.body?.name,
      email: req.body?.email,
      phone: req.body?.phone,
      preferredTableId: req.body?.preferredTableId,
      requireEmail: false,
      enforcePastCheck: true,
    });
    if (!out.ok) return res.status(out.status || 400).json({ error: out.error });
    res.status(201).json(out.booking);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

app.get("/api/admin/booking-suggestions", authMiddleware, (req, res) => {
  const r = getBookingSuggestions(db, {
    date: req.query.date,
    startHour: req.query.startHour,
    duration: req.query.duration,
  });
  if (r.error) return res.status(400).json({ error: r.error });
  res.json({ suggestions: r.suggestions });
});

// „Zajlik a játék” – ilyen asztalra nem osztunk új foglalást (nem „mozgatjuk”).
app.patch("/api/admin/tables/:tableId/in-play", authMiddleware, (req, res) => {
  const tid = clampInt(req.params.tableId, 1, 10);
  if (tid === null) return res.status(400).json({ error: "invalid_table" });
  const v = req.body?.inPlay;
  const inPlay = v === true || v === 1 || v === "1" ? 1 : 0;
  db.prepare(`UPDATE table_state SET in_play = ? WHERE table_id = ?`).run(inPlay, tid);
  res.json({ ok: true, tableId: tid, inPlay });
});

app.listen(PORT, () => {
  console.log(`[api] listening on http://localhost:${PORT} (origin ${ORIGIN})`);
});

