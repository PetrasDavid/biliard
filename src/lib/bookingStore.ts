// Simple in-memory booking store shared across components
export interface Booking {
  id: string;
  tableId: number;
  date: string; // yyyy-MM-dd
  startHour: number;
  duration: number;
  name: string;
  email: string;
  phone: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  createdAt: string;
}

let bookings: Booking[] = [];
let listeners: (() => void)[] = [];

const notify = () => listeners.forEach((l) => l());

export const bookingStore = {
  subscribe(listener: () => void) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  },
  getSnapshot() {
    return bookings;
  },
  addBooking(b: Omit<Booking, "id" | "createdAt" | "status">) {
    const newBooking: Booking = {
      ...b,
      id: crypto.randomUUID(),
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    bookings = [...bookings, newBooking];
    notify();
    return newBooking;
  },
  updateStatus(id: string, status: Booking["status"]) {
    bookings = bookings.map((b) => (b.id === id ? { ...b, status } : b));
    notify();
  },
  getActiveBookings() {
    return bookings.filter((b) => b.status === "confirmed" || b.status === "pending");
  },
  isSlotAvailable(date: string, startHour: number, duration: number) {
    const active = bookingStore.getActiveBookings();
    const occupiedTables = new Set<number>();
    for (const b of active) {
      if (b.date === date && startHour < b.startHour + b.duration && startHour + duration > b.startHour) {
        occupiedTables.add(b.tableId);
      }
    }
    // Find first available table
    for (let t = 1; t <= 10; t++) {
      if (!occupiedTables.has(t)) return t; // returns available table number
    }
    return null; // all occupied
  },
};
