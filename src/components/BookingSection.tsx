import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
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
const OPEN_HOUR = 14;
const CLOSE_HOUR = 26; // 02:00 next day represented as 26
const TIME_SLOTS = Array.from({ length: CLOSE_HOUR - OPEN_HOUR }, (_, i) => OPEN_HOUR + i);
const DURATIONS = [1, 2, 3, 4, 5];

const formatHour = (h: number) => {
  const actual = h >= 24 ? h - 24 : h;
  return `${actual.toString().padStart(2, "0")}:00`;
};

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
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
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

  // Check if time slot is valid (doesn't overflow past closing)
  const isValidSlot = (h: number) => h + duration <= CLOSE_HOUR;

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
          <span className="text-neon-blue text-sm font-semibold tracking-[0.2em] uppercase">Reservations</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
            Book Your <span className="text-primary">Table</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left: Date/Time/Duration */}
          <div className="space-y-8">
            {/* Date */}
            <div>
              <Label className="text-foreground font-semibold mb-3 block">Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal h-12", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2" size={16} />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => { setDate(d); setSelectedTable(null); }}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Duration */}
            <div>
              <Label className="text-foreground font-semibold mb-3 block">Duration</Label>
              <div className="flex gap-2 flex-wrap">
                {DURATIONS.map((d) => (
                  <Button
                    key={d}
                    variant={duration === d ? "default" : "outline"}
                    size="sm"
                    onClick={() => { setDuration(d); setSelectedTable(null); }}
                    className={duration === d ? "neon-glow-gold" : ""}
                  >
                    {d}h
                  </Button>
                ))}
              </div>
            </div>

            {/* Time slots */}
            <div>
              <Label className="text-foreground font-semibold mb-3 flex items-center gap-2">
                <Clock size={16} /> Start Time
              </Label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {TIME_SLOTS.map((h) => {
                  const valid = isValidSlot(h);
                  return (
                    <Button
                      key={h}
                      variant={startHour === h ? "default" : "outline"}
                      size="sm"
                      disabled={!valid}
                      onClick={() => { setStartHour(h); setSelectedTable(null); }}
                      className={cn(
                        "text-xs",
                        startHour === h && "neon-glow-gold"
                      )}
                    >
                      {formatHour(h)}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Table grid */}
            {date && startHour !== null && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Label className="text-foreground font-semibold mb-3 block">
                  Select Table — {format(date, "MMM d")} at {formatHour(startHour)} ({duration}h)
                </Label>
                {isFullHouse ? (
                  <div className="flex items-center gap-3 p-6 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive">
                    <AlertTriangle size={24} />
                    <div>
                      <p className="font-semibold">Full House!</p>
                      <p className="text-sm opacity-80">All tables are booked for this slot. Try a different time.</p>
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
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-secondary/30 border border-felt-foreground/20" /> Available</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-destructive/20 border border-destructive/40" /> Occupied</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary/20 border border-primary" /> Selected</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: Booking form */}
          <div className="bg-card border border-border rounded-xl p-8">
            <h3 className="font-display text-2xl font-semibold text-foreground mb-6">Your Details</h3>
            <div className="space-y-5">
              <div>
                <Label htmlFor="name" className="flex items-center gap-2 mb-2 text-foreground">
                  <User size={14} /> Full Name
                </Label>
                <Input id="name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className="h-12 bg-muted/30" />
              </div>
              <div>
                <Label htmlFor="email" className="flex items-center gap-2 mb-2 text-foreground">
                  <Mail size={14} /> Email
                </Label>
                <Input id="email" type="email" placeholder="john@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className="h-12 bg-muted/30" />
              </div>
              <div>
                <Label htmlFor="phone" className="flex items-center gap-2 mb-2 text-foreground">
                  <Phone size={14} /> Phone
                </Label>
                <Input id="phone" type="tel" placeholder="+1 234 567 890" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} className="h-12 bg-muted/30" />
              </div>

              {/* Summary */}
              {selectedTable && date && startHour !== null && (
                <div className="p-4 rounded-lg bg-muted/30 border border-border text-sm space-y-1">
                  <p className="text-muted-foreground">Booking summary:</p>
                  <p className="text-foreground font-medium">
                    Table #{selectedTable} · {format(date, "MMM d, yyyy")} · {formatHour(startHour)}–{formatHour(startHour + duration)} ({duration}h)
                  </p>
                </div>
              )}

              <Button
                size="lg"
                className="w-full neon-glow-gold font-semibold h-12"
                disabled={!canBook}
                onClick={handleBook}
              >
                Confirm Booking
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirm} onOpenChange={(open) => { if (!open) resetForm(); }}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                <Check size={20} className="text-felt-foreground" />
              </div>
              Booking Confirmed!
            </DialogTitle>
            <DialogDescription className="text-muted-foreground pt-2">
              Your table has been reserved. We'll see you at the club!
            </DialogDescription>
          </DialogHeader>
          {date && startHour !== null && selectedTable && (
            <div className="p-4 rounded-lg bg-muted/30 border border-border space-y-2 text-sm">
              <p><span className="text-muted-foreground">Table:</span> <span className="text-foreground font-medium">#{selectedTable}</span></p>
              <p><span className="text-muted-foreground">Date:</span> <span className="text-foreground font-medium">{format(date, "EEEE, MMMM d, yyyy")}</span></p>
              <p><span className="text-muted-foreground">Time:</span> <span className="text-foreground font-medium">{formatHour(startHour)} – {formatHour(startHour + duration)}</span></p>
              <p><span className="text-muted-foreground">Name:</span> <span className="text-foreground font-medium">{name}</span></p>
            </div>
          )}
          <Button onClick={resetForm} className="neon-glow-gold font-semibold">Done</Button>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default BookingSection;
