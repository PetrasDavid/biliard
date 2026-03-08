import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { hu } from "date-fns/locale";
import { CalendarIcon, Clock, User, Mail, Phone, AlertTriangle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface Booking {
  tableId: number;
  date: string;
  startHour: number;
  duration: number;
}

const TABLES = Array.from({ length: 10 }, (_, i) => i + 1);
const DURATIONS = [1, 2, 3, 4, 5];

// Returns open/close hours based on day of week (0=Sun, 6=Sat)
const getHoursForDate = (date: Date) => {
  const day = date.getDay();
  if (day === 0 || day === 6) return { open: 12, close: 22 };
  return { open: 15, close: 22 };
};

const formatHour = (h: number) => `${h.toString().padStart(2, "0")}:00`;

const BookingSection = () => {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [date, setDate] = useState<Date>();
  const [startHour, setStartHour] = useState<number | null>(null);
  const [duration, setDuration] = useState(1);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const dateStr = date ? format(date, "yyyy-MM-dd") : "";

  const { open: openHour, close: closeHour } = date ? getHoursForDate(date) : { open: 15, close: 22 };
  const timeSlots = useMemo(() => {
    return Array.from({ length: closeHour - openHour }, (_, i) => openHour + i);
  }, [openHour, closeHour]);

  const isTableOccupied = (tableId: number) => {
    if (!dateStr || startHour === null) return false;
    return bookings.some(
      (b) =>
        b.tableId === tableId &&
        b.date === dateStr &&
        startHour < b.startHour + b.duration &&
        startHour + duration > b.startHour
    );
  };

  const availableTables = useMemo(() => {
    if (!dateStr || startHour === null) return TABLES;
    return TABLES.filter((t) => !isTableOccupied(t));
  }, [dateStr, startHour, duration, bookings]);

  const isFullHouse = dateStr && startHour !== null && availableTables.length === 0;

  const canBook =
    date && startHour !== null && selectedTable && name.trim() && email.trim() && phone.trim() && !isTableOccupied(selectedTable);

  const handleBook = () => {
    if (!canBook || !date || startHour === null || !selectedTable) return;

    const nameVal = name.trim().slice(0, 100);
    const emailVal = email.trim().slice(0, 255);
    const phoneVal = phone.trim().slice(0, 20);

    if (!nameVal || !emailVal || !phoneVal) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      toast({ title: "Érvénytelen email", description: "Kérjük, adj meg egy érvényes email címet.", variant: "destructive" });
      return;
    }

    setBookings((prev) => [
      ...prev,
      { tableId: selectedTable, date: dateStr, startHour, duration },
    ]);
    setShowConfirm(true);
  };

  const resetForm = () => {
    setSelectedTable(null);
    setName("");
    setEmail("");
    setPhone("");
    setShowConfirm(false);
  };

  const isValidSlot = (h: number) => h + duration <= closeHour;

  return (
    <section id="booking" className="py-24 px-4">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Foglalás</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
            Foglald Le Az <span className="text-primary">Asztalodat</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left: Date/Time/Duration */}
          <div className="space-y-8">
            <div>
              <Label className="text-foreground font-semibold mb-3 block">Válassz Dátumot</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal h-12", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2" size={16} />
                    {date ? format(date, "yyyy. MMMM d., EEEE", { locale: hu }) : "Válassz dátumot"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => { setDate(d); setSelectedTable(null); setStartHour(null); }}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label className="text-foreground font-semibold mb-3 block">Időtartam</Label>
              <div className="flex gap-2 flex-wrap">
                {DURATIONS.map((d) => (
                  <Button
                    key={d}
                    variant={duration === d ? "default" : "outline"}
                    size="sm"
                    onClick={() => { setDuration(d); setSelectedTable(null); }}
                    className={duration === d ? "neon-glow-gold" : ""}
                  >
                    {d} óra
                  </Button>
                ))}
              </div>
            </div>

            {date && (
              <div>
                <Label className="text-foreground font-semibold mb-3 flex items-center gap-2">
                  <Clock size={16} /> Kezdés Időpontja
                </Label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {timeSlots.map((h) => {
                    const valid = isValidSlot(h);
                    return (
                      <Button
                        key={h}
                        variant={startHour === h ? "default" : "outline"}
                        size="sm"
                        disabled={!valid}
                        onClick={() => { setStartHour(h); setSelectedTable(null); }}
                        className={cn("text-xs", startHour === h && "neon-glow-gold")}
                      >
                        {formatHour(h)}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {date && startHour !== null && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Label className="text-foreground font-semibold mb-3 block">
                  Válassz Asztalt — {format(date, "MMM d.", { locale: hu })} {formatHour(startHour)} ({duration} óra)
                </Label>
                {isFullHouse ? (
                  <div className="flex items-center gap-3 p-6 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive">
                    <AlertTriangle size={24} />
                    <div>
                      <p className="font-semibold">Telt Ház!</p>
                      <p className="text-sm opacity-80">Minden asztal foglalt ebben az időpontban. Próbálj másik időpontot.</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-5 gap-3">
                    {TABLES.map((t) => {
                      const occupied = isTableOccupied(t);
                      const active = selectedTable === t;
                      return (
                        <button
                          key={t}
                          disabled={occupied}
                          onClick={() => setSelectedTable(t)}
                          className={cn(
                            "aspect-square rounded-xl border-2 flex flex-col items-center justify-center text-sm font-semibold transition-all duration-200",
                            occupied
                              ? "bg-destructive/20 border-destructive/40 text-destructive cursor-not-allowed"
                              : active
                              ? "bg-primary/20 border-primary text-primary neon-glow-gold scale-105"
                              : "bg-secondary/30 border-felt-foreground/20 text-felt-foreground hover:border-primary/50 hover:bg-secondary/50"
                          )}
                        >
                          <span className="text-lg">🎱</span>
                          <span>#{t}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="flex gap-6 mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-secondary/30 border border-felt-foreground/20" /> Szabad</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-destructive/20 border border-destructive/40" /> Foglalt</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary/20 border border-primary" /> Kiválasztva</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: Booking form */}
          <div className="bg-card border border-border rounded-xl p-8">
            <h3 className="font-display text-2xl font-semibold text-foreground mb-6">Adataid</h3>
            <div className="space-y-5">
              <div>
                <Label htmlFor="name" className="flex items-center gap-2 mb-2 text-foreground">
                  <User size={14} /> Teljes Név
                </Label>
                <Input id="name" placeholder="Kovács János" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className="h-12 bg-muted/30" />
              </div>
              <div>
                <Label htmlFor="email" className="flex items-center gap-2 mb-2 text-foreground">
                  <Mail size={14} /> Email
                </Label>
                <Input id="email" type="email" placeholder="janos@pelda.hu" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className="h-12 bg-muted/30" />
              </div>
              <div>
                <Label htmlFor="phone" className="flex items-center gap-2 mb-2 text-foreground">
                  <Phone size={14} /> Telefonszám
                </Label>
                <Input id="phone" type="tel" placeholder="+36 30 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} className="h-12 bg-muted/30" />
              </div>

              {selectedTable && date && startHour !== null && (
                <div className="p-4 rounded-lg bg-muted/30 border border-border text-sm space-y-1">
                  <p className="text-muted-foreground">Foglalás összegzése:</p>
                  <p className="text-foreground font-medium">
                    #{selectedTable} asztal · {format(date, "yyyy. MMM d.", { locale: hu })} · {formatHour(startHour)}–{formatHour(startHour + duration)} ({duration} óra)
                  </p>
                </div>
              )}

              <Button
                size="lg"
                className="w-full neon-glow-gold font-semibold h-12"
                disabled={!canBook}
                onClick={handleBook}
              >
                Foglalás Megerősítése
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showConfirm} onOpenChange={(open) => { if (!open) resetForm(); }}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                <Check size={20} className="text-felt-foreground" />
              </div>
              Foglalás Visszaigazolva!
            </DialogTitle>
            <DialogDescription className="text-muted-foreground pt-2">
              Az asztalod le van foglalva. Várunk a klubban!
            </DialogDescription>
          </DialogHeader>
          {date && startHour !== null && selectedTable && (
            <div className="p-4 rounded-lg bg-muted/30 border border-border space-y-2 text-sm">
              <p><span className="text-muted-foreground">Asztal:</span> <span className="text-foreground font-medium">#{selectedTable}</span></p>
              <p><span className="text-muted-foreground">Dátum:</span> <span className="text-foreground font-medium">{format(date, "yyyy. MMMM d., EEEE", { locale: hu })}</span></p>
              <p><span className="text-muted-foreground">Időpont:</span> <span className="text-foreground font-medium">{formatHour(startHour)} – {formatHour(startHour + duration)}</span></p>
              <p><span className="text-muted-foreground">Név:</span> <span className="text-foreground font-medium">{name}</span></p>
            </div>
          )}
          <Button onClick={resetForm} className="neon-glow-gold font-semibold">Rendben</Button>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default BookingSection;
