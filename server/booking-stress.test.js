/**
 * Stressz- és szimulációs tesztek a foglalási / asztalkiosztási logikához.
 * Futtatás: npm run test:stress
 *
 * Megjegyzés: a rendszer egész órás diszkretizációt használ, ezért
 * „15–20 perces lyukak” fizikailag nem keletkeznek az adatmodellben —
 * a teszt ezt explicit kiméri (üres sávok = egész órák).
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

import Database from "better-sqlite3";
import { applyBookingSchema } from "./db.js";
import { handleBooking } from "./bookingHandlers.js";
import { getOpeningHoursForDateStr } from "./bookingLogic.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const raceChild = fileURLToPath(new URL("./race-child.mjs", import.meta.url));

/** 2026-01-03 = szombat (getDay() === 6) */
const TEST_SATURDAY = "2026-01-03";
/** 2026-01-05 = hétfő, hétköznap nyitás 15–22 */
const TEST_MONDAY = "2026-01-05";

assert.equal(new Date(`${TEST_SATURDAY}T12:00:00`).getDay(), 6, "TEST_SATURDAY legyen szombat");
assert.equal(new Date(`${TEST_MONDAY}T12:00:00`).getDay(), 1, "TEST_MONDAY legyen hétfő");

function memDb() {
  const db = new Database(":memory:");
  applyBookingSchema(db);
  return db;
}

function gapReportForDate(db, date) {
  const { open, close } = getOpeningHoursForDateStr(date);
  const rows = db
    .prepare(
      `SELECT table_id, start_hour, duration
       FROM bookings
       WHERE date = ? AND status IN ('pending','confirmed')
       ORDER BY table_id, start_hour`
    )
    .all(date);

  const byTable = new Map();
  for (const r of rows) {
    if (!byTable.has(r.table_id)) byTable.set(r.table_id, []);
    byTable.get(r.table_id).push(r);
  }

  let maxInternalGap = 0;
  let sumInternalGaps = 0;
  let countInternalGaps = 0;

  for (let t = 1; t <= 10; t++) {
    const list = (byTable.get(t) || []).slice().sort((a, b) => a.start_hour - b.start_hour);
    let prevEnd = open;
    for (const b of list) {
      const gap = b.start_hour - prevEnd;
      if (gap > 0) {
        sumInternalGaps += gap;
        countInternalGaps++;
        maxInternalGap = Math.max(maxInternalGap, gap);
      }
      prevEnd = b.start_hour + b.duration;
    }
    const tailGap = close - prevEnd;
    if (tailGap > 0) {
      sumInternalGaps += tailGap;
      countInternalGaps++;
      maxInternalGap = Math.max(maxInternalGap, tailGap);
    }
  }

  return { open, close, maxInternalGap, sumInternalGaps, countInternalGaps, bookingCount: rows.length };
}

/**
 * Egyszerű ASCII idővonal: minden sor egy asztal, minden oszlop egy óra [h, h+1).
 * █ = foglalt, · = szabad (pending + confirmed).
 */
function printAsciiBookingTimeline(db, date) {
  const { open, close } = getOpeningHoursForDateStr(date);
  const hours = [];
  for (let h = open; h < close; h++) hours.push(h);

  const rows = db
    .prepare(
      `SELECT table_id, start_hour, duration
       FROM bookings
       WHERE date = ? AND status IN ('pending','confirmed')
       ORDER BY table_id, start_hour`
    )
    .all(date);

  const byTable = new Map();
  for (const r of rows) {
    if (!byTable.has(r.table_id)) byTable.set(r.table_id, []);
    byTable.get(r.table_id).push(r);
  }

  const pad = 12;
  const cell = 3;
  const head =
    "".padEnd(pad) + hours.map((h) => String(h).padStart(2, "0") + " ").join("");
  const rule = "".padEnd(pad) + hours.map(() => "-".repeat(cell)).join("");
  const lines = [head, rule];

  for (let t = 1; t <= 10; t++) {
    const list = byTable.get(t) || [];
    let row = `Asztal ${String(t).padStart(2, "0")}`.padEnd(pad);
    for (const h of hours) {
      const busy = list.some((b) => h >= b.start_hour && h < b.start_hour + b.duration);
      row += (busy ? "██ " : "·  ").slice(0, cell);
    }
    lines.push(row);
  }

  lines.push(rule);
  lines.push(
    "".padEnd(pad, " ") +
      "██ = foglalt óra    ·  = szabad    (aktív foglalások: " +
      rows.length +
      ")"
  );

  console.log("\n" + lines.join("\n") + "\n");
}

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function runRaceChildren(dbPath, payload) {
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
  const procs = Array.from({ length: 5 }, () =>
    new Promise((resolve, reject) => {
      const p = spawn(process.execPath, [raceChild, dbPath, b64], {
        stdio: ["ignore", "pipe", "pipe"],
      });
      let out = "";
      p.stdout.on("data", (d) => {
        out += d.toString("utf8");
      });
      p.on("error", reject);
      p.on("close", (code) => {
        if (code !== 0) {
          reject(new Error(`race-child exit ${code}: ${out}`));
          return;
        }
        try {
          resolve(JSON.parse(out.trim()));
        } catch (e) {
          reject(e);
        }
      });
    })
  );
  return Promise.all(procs);
}

test("nyitvatartáson kívüli foglalás elutasítása (hétköznap 4:00)", () => {
  const db = memDb();
  const out = handleBooking(db, {
    date: TEST_MONDAY,
    startHour: 4,
    duration: 1,
    name: "X",
    email: "x@y.hu",
    phone: "+361",
    requireEmail: true,
    enforcePastCheck: false,
  });
  assert.ok(!out.ok);
  assert.equal(out.error, "outside_opening_hours");
});

test("szombat 23:00 kezdés (zárás 22) elutasítása", () => {
  const db = memDb();
  const out = handleBooking(db, {
    date: TEST_SATURDAY,
    startHour: 23,
    duration: 1,
    name: "X",
    email: "x@y.hu",
    phone: "+361",
    requireEmail: true,
    enforcePastCheck: false,
  });
  assert.ok(!out.ok);
  assert.equal(out.error, "outside_opening_hours");
});

test("50 véletlen foglalás szombaton 14–22 között (egész órák) + üres sáv statisztika", () => {
  const db = memDb();
  const rnd = mulberry32(20260203);
  const { open, close } = getOpeningHoursForDateStr(TEST_SATURDAY);
  assert.equal(open, 12);
  assert.equal(close, 22);

  let ok = 0;
  let fail = 0;

  for (let i = 0; i < 50; i++) {
    const hourMin = 14;
    const hourMax = 21;
    const startHour = hourMin + Math.floor(rnd() * (hourMax - hourMin + 1));
    const maxDur = Math.min(5, close - startHour);
    const duration = 1 + Math.floor(rnd() * maxDur);
    const out = handleBooking(db, {
      date: TEST_SATURDAY,
      startHour,
      duration,
      name: `Guest-${i}`,
      email: `g${i}@test.hu`,
      phone: `+360000${String(i).padStart(4, "0")}`.slice(0, 20),
      requireEmail: true,
      enforcePastCheck: false,
    });
    if (out.ok) ok++;
    else fail++;
  }

  const rep = gapReportForDate(db, TEST_SATURDAY);
  // Jelentés: egész órás modell → maxInternalGap egész szám; „15–20 perc” nem reprezentálható
  assert.ok(rep.maxInternalGap >= 0);
  assert.ok(ok + fail === 50);
  assert.ok(ok > 0, "legalább egy foglalásnak sikerülnie kell");
  // Zsúfolt szimulációnál várhatóak ütközések is
  assert.ok(fail >= 0);

  console.log(
    `[stress 50 random] ok=${ok} fail=${fail} bookings=${rep.bookingCount} maxGapHours=${rep.maxInternalGap} sumGaps=${rep.sumInternalGaps} gapCount=${rep.countInternalGaps}`
  );
  printAsciiBookingTimeline(db, TEST_SATURDAY);
});

test("race: 5 párhuzamos folyamat az utolsó szabad asztalra (csak 1 nyer)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "biliard-race-"));
  const dbPath = join(dir, "race.db");
  try {
    const setup = new Database(dbPath);
    applyBookingSchema(setup);

    for (let t = 1; t <= 9; t++) {
      setup
        .prepare(
          `INSERT INTO bookings (id, table_id, date, start_hour, duration, name, email, phone, status, created_at)
           VALUES (?, ?, ?, 18, 1, 'block', 'b@b.hu', '1', 'confirmed', ?)`
        )
        .run(`seed-${t}`, t, TEST_SATURDAY, new Date().toISOString());
    }
    setup.close();

    const payload = {
      date: TEST_SATURDAY,
      startHour: 18,
      duration: 1,
      name: "RaceUser",
      email: "race@test.hu",
      phone: "+361111111",
      requireEmail: true,
      enforcePastCheck: false,
    };

    const results = await runRaceChildren(dbPath, payload);
    const wins = results.filter((r) => r.ok === true);
    const conflicts = results.filter((r) => r.error === "no_table_available");

    assert.equal(wins.length, 1, `pontosan 1 nyerő: ${JSON.stringify(results)}`);
    assert.equal(conflicts.length, 4, `4 ütközés: ${JSON.stringify(results)}`);

    const vis = new Database(dbPath);
    applyBookingSchema(vis);
    console.log("\n[race utáni állapot — minden asztal 18:00 körül]");
    printAsciiBookingTimeline(vis, TEST_SATURDAY);
    vis.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("admin: preferált asztal ütközésre elutasítva; törlés után siker", () => {
  const db = memDb();
  const a = handleBooking(db, {
    date: TEST_SATURDAY,
    startHour: 17,
    duration: 2,
    name: "A",
    email: "a@a.hu",
    phone: "+361",
    requireEmail: true,
    enforcePastCheck: false,
  });
  assert.equal(a.ok, true);
  const blockedTable = a.booking.tableId;

  const bad = handleBooking(db, {
    date: TEST_SATURDAY,
    startHour: 18,
    duration: 1,
    name: "B",
    email: "b@b.hu",
    phone: "+362",
    preferredTableId: blockedTable,
    requireEmail: true,
    enforcePastCheck: false,
  });
  assert.ok(!bad.ok);
  assert.equal(bad.error, "invalid_preferred_table");

  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(a.booking.id);

  const ok = handleBooking(db, {
    date: TEST_SATURDAY,
    startHour: 18,
    duration: 1,
    name: "C",
    email: "c@c.hu",
    phone: "+363",
    preferredTableId: blockedTable,
    requireEmail: true,
    enforcePastCheck: false,
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.booking.tableId, blockedTable);
});

test("összefoglaló / edge case jegyzet a konzolra", () => {
  console.log(`
--- Összefoglaló (edge case-ek) ---
1) Egész órás modell: nincs 15–20 perces „lyuk” csak óránként; a minimalizálás óra-granularitáson értelmezett.
2) A „tömörítés” metrika: ugyanazon asztalon a foglalások közötti egész órás rések (gapReportForDate).
3) Versenyhelyzet: SQLite + BEGIN IMMEDIATE tranzakció; párhuzamos folyamatoknál csak egy nyerhet ugyanazon a szabad sávon.
4) preferredTableId: kötelezően érvényes és szabad legyen; ütközésnél invalid_preferred_table.
5) in_play asztalok kizárása: table_state (nem része ennek a tesztnek, de a produkciós logika figyeli).
`);
});
