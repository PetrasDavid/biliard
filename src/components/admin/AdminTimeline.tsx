import { useMemo } from "react";
import type { Booking } from "@/lib/bookingStore";

interface Props {
  bookings: Booking[];
  date: string;
}

const TABLES = Array.from({ length: 10 }, (_, i) => i + 1);

const getHoursForDateStr = (dateStr: string) => {
  const d = new Date(dateStr + "T00:00");
  const day = d.getDay();
  if (day === 0 || day === 6) return { open: 12, close: 22 };
  return { open: 15, close: 22 };
};

const COLORS = [
  "bg-primary/60",
  "bg-accent/50",
  "bg-secondary/60",
  "bg-destructive/40",
  "bg-primary/40",
  "bg-accent/30",
];

const AdminTimeline = ({ bookings, date }: Props) => {
  const { open, close } = getHoursForDateStr(date);
  const totalHours = close - open;
  const hours = Array.from({ length: totalHours }, (_, i) => open + i);

  const bookingMap = useMemo(() => {
    const map: Record<number, Booking[]> = {};
    for (const t of TABLES) map[t] = [];
    for (const b of bookings) {
      if (map[b.tableId]) map[b.tableId].push(b);
    }
    return map;
  }, [bookings]);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Time header */}
          <div className="flex border-b border-border">
            <div className="w-20 shrink-0 px-3 py-2 text-xs font-medium text-muted-foreground bg-muted/20">
              Asztal
            </div>
            <div className="flex-1 flex">
              {hours.map((h) => (
                <div key={h} className="flex-1 px-1 py-2 text-xs text-center text-muted-foreground border-l border-border/50">
                  {h.toString().padStart(2, "0")}:00
                </div>
              ))}
            </div>
          </div>

          {/* Table rows */}
          {TABLES.map((table) => (
            <div key={table} className="flex border-b border-border/30 hover:bg-muted/10 transition-colors">
              <div className="w-20 shrink-0 px-3 py-3 text-sm font-medium text-foreground bg-muted/10 flex items-center gap-1.5">
                <span>🎱</span>#{table}
              </div>
              <div className="flex-1 relative" style={{ height: 44 }}>
                {/* Grid lines */}
                <div className="absolute inset-0 flex">
                  {hours.map((h) => (
                    <div key={h} className="flex-1 border-l border-border/20" />
                  ))}
                </div>
                {/* Booking blocks */}
                {bookingMap[table]?.map((b, i) => {
                  const left = ((b.startHour - open) / totalHours) * 100;
                  const width = (b.duration / totalHours) * 100;
                  return (
                    <div
                      key={b.id}
                      className={`absolute top-1 bottom-1 rounded-md ${COLORS[i % COLORS.length]} flex items-center justify-center text-xs font-medium text-foreground truncate px-2 border border-border/30`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`${b.name} · ${b.startHour}:00–${b.startHour + b.duration}:00`}
                    >
                      {b.name}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {bookings.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Nincs foglalás erre a napra.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTimeline;
