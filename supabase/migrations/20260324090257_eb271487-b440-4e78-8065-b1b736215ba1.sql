-- Create bookings table
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  table_id INTEGER NOT NULL CHECK (table_id >= 1 AND table_id <= 10),
  date DATE NOT NULL,
  start_hour INTEGER NOT NULL CHECK (start_hour >= 0 AND start_hour <= 23),
  duration INTEGER NOT NULL CHECK (duration >= 1 AND duration <= 5),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Anyone can read bookings (needed for availability checks)
CREATE POLICY "Anyone can read bookings" ON public.bookings FOR SELECT USING (true);

-- Anyone can insert bookings (public booking form)
CREATE POLICY "Anyone can insert bookings" ON public.bookings FOR INSERT WITH CHECK (true);

-- Anyone can update bookings (admin actions - will be secured later with auth)
CREATE POLICY "Anyone can update bookings" ON public.bookings FOR UPDATE USING (true);

-- Index for fast availability queries
CREATE INDEX idx_bookings_date_status ON public.bookings (date, status);
CREATE INDEX idx_bookings_table_date ON public.bookings (table_id, date);