import { useState, useMemo, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { hu } from "date-fns/locale";
import { CalendarIcon, Clock, Users, LogOut, Search, CheckCircle, Trash2, BarChart3 } from "lucide-react";
import { fetchAllBookings, updateBookingStatus, type Booking } from "@/lib/bookingStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminTimeline from "./AdminTimeline";

interface Props {
  onLogout: () => void;
}

const formatHour = (h: number) => `${h.toString().padStart(2, "0")}:00`;

const statusLabels: Record<Booking["status"], string> = {
  pending: "Függőben",
  confirmed: "Visszaigazolt",
  cancelled: "Lemondva",
  completed: "Teljesítve",
};

const statusColors: Record<Booking["status"], string> = {
  pending: "bg-primary/20 text-primary",
  confirmed: "bg-secondary/20 text-felt-foreground",
  cancelled: "bg-destructive/20 text-destructive",
  completed: "bg-muted text-muted-foreground",
};

const AdminDashboard = ({ onLogout }: Props) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));

  const loadBookings = useCallback(async () => {
    try {
      const data = await fetchAllBookings();
      setBookings(data);
    } catch (e) {
      console.error("Failed to load bookings", e);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleStatusChange = async (id: string, status: Booking["status"]) => {
    try {
      await updateBookingStatus(id, status);
      await loadBookings();
    } catch (e) {
      console.error("Failed to update status", e);
    }
  };

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const todayBookings = useMemo(
    () => bookings.filter((b) => b.date === todayStr && b.status !== "cancelled"),
    [bookings, todayStr]
  );

  const peakHour = useMemo(() => {
    if (todayBookings.length === 0) return null;
    const hourCounts: Record<number, number> = {};
    for (const b of todayBookings) {
      for (let h = b.startHour; h < b.startHour + b.duration; h++) {
        hourCounts[h] = (hourCounts[h] || 0) + 1;
      }
    }
    const max = Math.max(...Object.values(hourCounts));
    const hour = Number(Object.entries(hourCounts).find(([, v]) => v === max)?.[0]);
    return { hour, count: max };
  }, [todayBookings]);

  const filteredBookings = useMemo(() => {
    const q = search.toLowerCase();
    return bookings
      .filter((b) =>
        b.name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.date.includes(q)
      )
      .sort((a, b) => {
        if (a.date !== b.date) return a.date > b.date ? -1 : 1;
        return b.startHour - a.startHour;
      });
  }, [bookings, search]);

  const dateBookings = useMemo(
    () => bookings.filter((b) => b.date === selectedDate && b.status !== "cancelled"),
    [bookings, selectedDate]
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-30">
        <div className="container mx-auto flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-3">
            <span className="text-xl">🎱</span>
            <h1 className="font-display text-lg font-bold text-foreground">Club Biliárd Admin</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={onLogout} className="text-muted-foreground">
            <LogOut size={16} className="mr-1" /> Kilépés
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-8">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <CalendarIcon size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{todayBookings.length}</p>
                <p className="text-xs text-muted-foreground">Mai foglalások</p>
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                <Users size={20} className="text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{bookings.filter((b) => b.status !== "cancelled").length}</p>
                <p className="text-xs text-muted-foreground">Összes aktív</p>
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                <BarChart3 size={20} className="text-felt-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {peakHour ? formatHour(peakHour.hour) : "—"}
                </p>
                <p className="text-xs text-muted-foreground">Mai csúcsóra</p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-foreground flex items-center gap-2">
              <Clock size={18} /> Időrendi Nézet
            </h2>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-44 h-9 bg-muted/30 text-sm"
            />
          </div>
          <AdminTimeline bookings={dateBookings} date={selectedDate} />
        </div>

        {/* Booking List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-foreground">Összes Foglalás</h2>
            <div className="relative w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Keresés..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 bg-muted/30 text-sm"
              />
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CalendarIcon size={40} className="mx-auto mb-3 opacity-30" />
              <p>Nincs foglalás{search ? " a keresésre" : ""}.</p>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Név</th>
                      <th className="px-4 py-3 font-medium">Dátum</th>
                      <th className="px-4 py-3 font-medium">Idő</th>
                      <th className="px-4 py-3 font-medium">Asztal</th>
                      <th className="px-4 py-3 font-medium">Státusz</th>
                      <th className="px-4 py-3 font-medium">Kapcsolat</th>
                      <th className="px-4 py-3 font-medium text-right">Műveletek</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">{b.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {format(new Date(b.date + "T00:00"), "MMM d., EEE", { locale: hu })}
                        </td>
                        <td className="px-4 py-3 text-foreground">
                          {formatHour(b.startHour)}–{formatHour(b.startHour + b.duration)}
                        </td>
                        <td className="px-4 py-3 text-foreground">#{b.tableId}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[b.status]}`}>
                            {statusLabels[b.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          <div>{b.email}</div>
                          <div>{b.phone}</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {(b.status === "confirmed" || b.status === "pending") && (
                            <div className="flex gap-1 justify-end">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStatusChange(b.id, "completed")}
                                className="text-felt-foreground hover:text-felt-foreground h-8 px-2"
                                title="Teljesítve"
                              >
                                <CheckCircle size={14} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStatusChange(b.id, "cancelled")}
                                className="text-destructive hover:text-destructive h-8 px-2"
                                title="Lemondás"
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
