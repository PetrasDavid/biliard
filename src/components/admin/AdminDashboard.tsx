import { useState, useMemo, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { hu } from "date-fns/locale";
import { CalendarIcon, Clock, Users, LogOut, Search, CheckCircle, Trash2, BarChart3 } from "lucide-react";
import {
  adminCreateBooking,
  fetchAdminBookingSuggestions,
  fetchAllBookings,
  updateBookingStatus,
  type Booking,
  type TableSuggestion,
} from "@/lib/bookingStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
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
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "create">("overview");

  const [newDate, setNewDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [newStartHour, setNewStartHour] = useState("18");
  const [newDuration, setNewDuration] = useState("2");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [suggestions, setSuggestions] = useState<TableSuggestion[]>([]);
  const [preferredTableId, setPreferredTableId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      const data = await fetchAllBookings(search || undefined);
      setBookings(data);
    } catch (e) {
      console.error("Failed to load bookings", e);
      if (e instanceof Error && e.message === "unauthorized") {
        onLogout();
      }
    }
  }, [search, onLogout]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void loadBookings();
    }, 30_000);
    return () => window.clearInterval(id);
  }, [loadBookings]);

  useEffect(() => {
    if (activeTab !== "create") return;
    const t = window.setTimeout(() => {
      const sh = Number(newStartHour);
      const dur = Number(newDuration);
      if (!newDate || !Number.isFinite(sh) || !Number.isFinite(dur)) {
        setSuggestions([]);
        return;
      }
      void (async () => {
        try {
          const s = await fetchAdminBookingSuggestions({
            date: newDate,
            startHour: Math.trunc(sh),
            duration: Math.trunc(dur),
          });
          setSuggestions(s);
        } catch {
          setSuggestions([]);
        }
      })();
    }, 400);
    return () => window.clearTimeout(t);
  }, [activeTab, newDate, newStartHour, newDuration]);

  const handleStatusChange = async (id: string, status: Booking["status"]) => {
    try {
      await updateBookingStatus(id, status);
      await loadBookings();
    } catch (e) {
      console.error("Failed to update status", e);
      toast({
        title: "Művelet sikertelen",
        description: "Nem sikerült frissíteni a foglalást. Ellenőrizd a bejelentkezést és a hálózatot.",
        variant: "destructive",
      });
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

  const handleCreate = async () => {
    const startHourNum = Number(newStartHour);
    const durationNum = Number(newDuration);
    if (!newDate || !Number.isFinite(startHourNum) || !Number.isFinite(durationNum) || !newName.trim() || !newPhone.trim()) {
      toast({
        title: "Hiányzó adatok",
        description: "Dátum, kezdés, időtartam, név és telefonszám megadása kötelező.",
        variant: "destructive",
      });
      return;
    }

    setCreating(true);
    try {
      await adminCreateBooking({
        date: newDate,
        startHour: Math.trunc(startHourNum),
        duration: Math.trunc(durationNum),
        name: newName.trim(),
        phone: newPhone.trim(),
        email: newEmail.trim() || undefined,
        preferredTableId: preferredTableId ?? undefined,
      });
      toast({ title: "Foglalás hozzáadva", description: "Sikeresen rögzítve." });
      setSelectedDate(newDate);
      setActiveTab("overview");
      setNewName("");
      setNewPhone("");
      setNewEmail("");
      setPreferredTableId(null);
      await loadBookings();
    } catch (e) {
      console.error("Create booking failed", e);
      if (e instanceof Error && e.message === "invalid_preferred_table") {
        toast({
          title: "Az asztal nem választható",
          description: "A kiválasztott asztal foglalt / játék alatt áll. Válassz másikat vagy „Automatikus” módot.",
          variant: "destructive",
        });
        return;
      }
      if (e instanceof Error && e.message === "no_table_available") {
        toast({
          title: "Nincs szabad asztal",
          description: "Erre az időpontra minden asztal foglalt. Próbálj másik időt.",
          variant: "destructive",
        });
        return;
      } else if (e instanceof Error && e.message === "unauthorized") {
        onLogout();
      } else {
        toast({
          title: "Hiba történt",
          description: "Nem sikerült létrehozni a foglalást.",
          variant: "destructive",
        });
      }
    } finally {
      setCreating(false);
    }
  };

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
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "overview" | "create")} className="w-full">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="overview">Áttekintés</TabsTrigger>
            <TabsTrigger value="create">Új foglalás</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8 mt-6">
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
                                onClick={() => setCancelTarget(b)}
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
          </TabsContent>

          <TabsContent value="create" className="mt-6">
            <div className="bg-card border border-border rounded-xl p-6 max-w-2xl">
              <h2 className="font-display text-xl font-semibold text-foreground mb-1">Új foglalás felvétele</h2>
              <p className="text-sm text-muted-foreground mb-6">Telefonos foglalások gyors rögzítéséhez.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Dátum</label>
                  <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="h-11 bg-muted/30" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Kezdés (óra)</label>
                  <Input
                    type="number"
                    min={0}
                    max={23}
                    value={newStartHour}
                    onChange={(e) => setNewStartHour(e.target.value)}
                    className="h-11 bg-muted/30"
                    placeholder="18"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Időtartam (óra)</label>
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="h-11 bg-muted/30"
                    placeholder="2"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Név</label>
                  <Input value={newName} onChange={(e) => setNewName(e.target.value)} className="h-11 bg-muted/30" placeholder="Kovács János" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Telefonszám</label>
                  <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="h-11 bg-muted/30" placeholder="+36 30 123 4567" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Email (opcionális)</label>
                  <Input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="h-11 bg-muted/30"
                    placeholder="(ha van)"
                  />
                </div>
              </div>

              {suggestions.length > 0 && (
                <div className="mt-6 rounded-lg border border-border bg-muted/20 p-4">
                  <p className="text-sm font-semibold text-foreground mb-2">Ajánlott asztalok</p>
                  <p className="text-xs text-muted-foreground mb-3">
                    A rendszer a legkisebb „üres sávot” hagyó asztalt részesíti előnyben, és előbb a 1–4-es zónát tölti.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <Button
                        key={s.tableId}
                        type="button"
                        size="sm"
                        variant={preferredTableId === s.tableId ? "default" : "outline"}
                        onClick={() => setPreferredTableId(s.tableId)}
                        className={preferredTableId === s.tableId ? "neon-glow-gold" : ""}
                      >
                        #{s.tableId} · üres: {s.gapBefore}+{s.gapAfter}h · zóna {s.tier + 1}
                      </Button>
                    ))}
                    <Button type="button" size="sm" variant="ghost" onClick={() => setPreferredTableId(null)}>
                      Automatikus (legjobb)
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <Button className="neon-glow-gold font-semibold" onClick={handleCreate} disabled={creating}>
                  {creating ? "Mentés…" : "Foglalás hozzáadása"}
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("overview")} disabled={creating}>
                  Mégse
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog open={cancelTarget !== null} onOpenChange={(open) => !open && setCancelTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Lemondod ezt a foglalást?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget && (
                <>
                  <span className="text-foreground font-medium">{cancelTarget.name}</span> ·{" "}
                  {format(new Date(cancelTarget.date + "T12:00:00"), "yyyy. MMM d.", { locale: hu })} ·{" "}
                  {formatHour(cancelTarget.startHour)}–{formatHour(cancelTarget.startHour + cancelTarget.duration)}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Mégse</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                const t = cancelTarget;
                setCancelTarget(null);
                if (t) void handleStatusChange(t.id, "cancelled");
              }}
            >
              Lemondás
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminDashboard;
