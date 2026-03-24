import { supabase } from "@/integrations/supabase/client";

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

// Map DB row to our Booking interface
const mapRow = (row: any): Booking => ({
  id: row.id,
  tableId: row.table_id,
  date: row.date,
  startHour: row.start_hour,
  duration: row.duration,
  name: row.name,
  email: row.email,
  phone: row.phone,
  status: row.status as Booking["status"],
  createdAt: row.created_at,
});

export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .in("status", ["pending", "confirmed"])
    .order("date", { ascending: true });
  if (error) throw error;
  return (data || []).map(mapRow);
}

export async function fetchAllBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapRow);
}

export async function addBooking(
  b: Omit<Booking, "id" | "createdAt" | "status">
): Promise<Booking> {
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      table_id: b.tableId,
      date: b.date,
      start_hour: b.startHour,
      duration: b.duration,
      name: b.name,
      email: b.email,
      phone: b.phone,
      status: "confirmed",
    })
    .select()
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function updateBookingStatus(
  id: string,
  status: Booking["status"]
): Promise<void> {
  const { error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}

export function isSlotAvailable(
  activeBookings: Booking[],
  date: string,
  startHour: number,
  duration: number
): number | null {
  const occupiedTables = new Set<number>();
  for (const b of activeBookings) {
    if (
      b.date === date &&
      startHour < b.startHour + b.duration &&
      startHour + duration > b.startHour
    ) {
      occupiedTables.add(b.tableId);
    }
  }
  for (let t = 1; t <= 10; t++) {
    if (!occupiedTables.has(t)) return t;
  }
  return null;
}
