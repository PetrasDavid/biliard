import { useState, useMemo, useEffect, useCallback } from "react";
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
import { fetchBookings, addBooking, isSlotAvailable, type Booking } from "@/lib/bookingStore";

const DURATIONS = [1, 2, 3, 4, 5];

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const data = await fetchBookings();
      setBookings(data);
    } catch (e) {
      console.error("Failed to load bookings", e);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const dateStr = date ? format(date, "yyyy-MM-dd") : "";
  const { open: openHour, close: closeHour } = date ? getHoursForDate(date) : { open: 15, close: 22 };

  const timeSlots = useMemo(() => {
    return Array.from({ length: closeHour - openHour }, (_, i) => openHour + i);
  }, [openHour, closeHour]);

  const availableTable = dateStr && startHour !== null
    ? isSlotAvailable(bookings, dateStr, startHour, duration)
    : null;

  const hasAvailability = dateStr && startHour !== null ? availableTable !== null : true;

  const canBook = date && startHour !== null && hasAvailability && name.trim() && email.trim() && phone.trim() && !submitting;

  const isValidSlot = (h: number) => h + duration <= closeHour;

  const slotAvailability = useMemo(() => {
    if (!dateStr) return {};
    const result: Record<number, boolean> = {};
    for (const h of timeSlots) {
      if (!isValidSlot(h)) { result[h] = false; continue; }
      result[h] = isSlotAvailable(bookings, dateStr, h, duration) !== null;
    }
    return result;
  }, [dateStr, timeSlots, duration, bookings]);

  const handleBook = async () => {
    if (!canBook || !date || startHour === null || !availableTable) return;

    const nameVal = name.trim().slice(0, 100);
    const emailVal = email.trim().slice(0, 255);
    const phoneVal = phone.trim().slice(0, 20);

    if (!nameVal || !emailVal || !phoneVal) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      toast({ title: "Érvénytelen email", description: "Kérjük, adj meg egy érvényes email címet.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await addBooking({
        tableId: availableTable,
        date: dateStr,
        startHour,
        duration,
        name: nameVal,
        email: emailVal,
        phone: phoneVal,
      });
      await loadBookings();
      setShowConfirm(true);
    } catch (e) {
      console.error("Booking failed", e);
      toast({ title: "Hiba történt", description: "A foglalás nem sikerült. Próbáld újra.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setShowConfirm(false);
  };

  return (
    <section id="booking" className="py-24 px-4">
      <div className="container mx-auto max-w-4xl">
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
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto">
            Válassz dátumot, időpontot és időtartamot — mi automatikusan kiválasztjuk a legjobb szabad asztalt számodra.
          </p>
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
                    onSelect={(d) => { setDate(d); setStartHour(null); }}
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
                    onClick={() => setDuration(d)}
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
                    const available = slotAvailability[h];
                    const selected = startHour === h;
                    return (
                      <Button
                        key={h}
                        variant={selected ? "default" : "outline"}
                        size="sm"
                        disabled={!valid || !available}
                        onClick={() => setStartHour(h)}
                        className={cn(
                          "text-xs relative",
                          selected && "neon-glow-gold",
                          valid && !available && "opacity-50 line-through"
                        )}
                      >
                        {formatHour(h)}
                      </Button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-2">Az áthúzott időpontok teltházasak.</p>
              </div>
            )}

            {date && startHour !== null && !hasAvailability && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center gap-3 p-6 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive">
                  <AlertTriangle size={24} />
                  <div>
                    <p className="font-semibold">Nincs Szabad Asztal!</p>
                    <p className="text-sm opacity-80">Minden asztal foglalt ebben az időpontban. Próbálj másik időpontot.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {date && startHour !== null && hasAvailability && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/20 border border-secondary/40 text-felt-foreground">
                  <Check size={20} />
                  <p className="text-sm">Van szabad asztal erre az időpontra!</p>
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

              {date && startHour !== null && hasAvailability && (
                <div className="p-4 rounded-lg bg-muted/30 border border-border text-sm space-y-1">
                  <p className="text-muted-foreground">Foglalás összegzése:</p>
                  <p className="text-foreground font-medium">
                    {format(date, "yyyy. MMM d.", { locale: hu })} · {formatHour(startHour)}–{formatHour(startHour + duration)} ({duration} óra)
                  </p>
                </div>
              )}

              <Button
                size="lg"
                className="w-full neon-glow-gold font-semibold h-12"
                disabled={!canBook}
                onClick={handleBook}
              >
                {submitting ? "Feldolgozás..." : "Foglalás Megerősítése"}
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
          {date && startHour !== null && (
            <div className="p-4 rounded-lg bg-muted/30 border border-border space-y-2 text-sm">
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
