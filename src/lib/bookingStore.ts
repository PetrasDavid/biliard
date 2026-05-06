const API_BASE = import.meta.env.VITE_API_BASE || "";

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

/** Public availability returns only overlap fields (no PII). */
export interface BookingSlot {
  tableId: number;
  date: string;
  startHour: number;
  duration: number;
}

export async function fetchBookingSlots(): Promise<BookingSlot[]> {
  // Kept for backward compatibility; prefer fetchAvailability(date) below.
  throw new Error("fetchBookingSlots requires a date. Use fetchAvailability(date).");
}

export async function fetchAvailability(date: string): Promise<{
  open: number;
  close: number;
  bookings: BookingSlot[];
}> {
  const res = await fetch(`${API_BASE}/api/availability?date=${encodeURIComponent(date)}`);
  if (!res.ok) throw new Error("availability_failed");
  const json = (await res.json()) as {
    open: number;
    close: number;
    bookings: BookingSlot[];
  };
  return json;
}

export async function addBooking(
  b: Omit<Booking, "id" | "createdAt" | "status" | "tableId">
): Promise<Booking> {
  const res = await fetch(`${API_BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(b),
  });

  if (res.status === 409) throw new Error("no_table_available");
  if (!res.ok) throw new Error("booking_failed");

  return (await res.json()) as Booking;
}

// ---------------- Admin API ----------------
let adminToken: string | null = null;
export function setAdminToken(token: string | null) {
  adminToken = token;
}
export function getAdminToken() {
  return adminToken;
}

export async function adminLogin(username: string, password: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (res.status === 401) throw new Error("invalid_credentials");
  if (!res.ok) throw new Error("login_failed");
  const json = (await res.json()) as { token: string };
  setAdminToken(json.token);
  return json.token;
}

export async function fetchAllBookings(search?: string, date?: string): Promise<Booking[]> {
  const token = getAdminToken();
  if (!token) throw new Error("unauthorized");
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (date) params.set("date", date);
  const res = await fetch(`${API_BASE}/api/admin/bookings?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) throw new Error("fetch_failed");
  return (await res.json()) as Booking[];
}

export async function updateBookingStatus(id: string, status: Booking["status"]): Promise<void> {
  const token = getAdminToken();
  if (!token) throw new Error("unauthorized");
  const res = await fetch(`${API_BASE}/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) throw new Error("update_failed");
}

export interface TableSuggestion {
  tableId: number;
  tier: number;
  gapBefore: number;
  gapAfter: number;
  fragmentation: number;
  sortKey: number[];
}

export async function fetchAdminBookingSuggestions(params: {
  date: string;
  startHour: number;
  duration: number;
}): Promise<TableSuggestion[]> {
  const token = getAdminToken();
  if (!token) throw new Error("unauthorized");
  const qs = new URLSearchParams({
    date: params.date,
    startHour: String(params.startHour),
    duration: String(params.duration),
  });
  const res = await fetch(`${API_BASE}/api/admin/booking-suggestions?${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) throw new Error("unauthorized");
  if (!res.ok) throw new Error("suggestions_failed");
  const json = (await res.json()) as { suggestions: TableSuggestion[] };
  return json.suggestions ?? [];
}

export async function adminCreateBooking(input: {
  date: string;
  startHour: number;
  duration: number;
  name: string;
  phone: string;
  email?: string;
  preferredTableId?: number;
}): Promise<Booking> {
  const token = getAdminToken();
  if (!token) throw new Error("unauthorized");
  const res = await fetch(`${API_BASE}/api/admin/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  const data = (await res.json().catch(() => ({}))) as Booking & { error?: string };
  if (res.status === 401) throw new Error("unauthorized");
  if (res.status === 409) throw new Error("no_table_available");
  if (!res.ok) {
    const code = data?.error;
    if (code === "invalid_preferred_table") throw new Error("invalid_preferred_table");
    if (code === "outside_opening_hours") throw new Error("outside_opening_hours");
    if (code === "past_time") throw new Error("past_time");
    throw new Error("create_failed");
  }
  return data as Booking;
}

export function isSlotAvailable(
  slots: BookingSlot[],
  date: string,
  startHour: number,
  duration: number
): number | null {
  const occupiedTables = new Set<number>();
  for (const b of slots) {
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
