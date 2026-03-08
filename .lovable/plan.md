

# 🎱 Premium Billiard Club Website

## Pages & Layout

**Single-page layout** with smooth scroll navigation and a sticky header with dark theme (deep greens, charcoal grays, gold/electric blue neon accents).

---

## Sections (top to bottom)

1. **Hero Section** — Full-screen atmospheric background with club name, tagline, and prominent "Book a Table" CTA button with neon glow effect

2. **About Us** — Split layout with elegant description of the club's atmosphere, animated on scroll

3. **Gallery** — Masonry photo grid showcasing tables, bar, and interior (placeholder images initially)

4. **Services & Programs** — Card grid for amateur tournaments, coaching sessions, and corporate events with hover effects

5. **Pricing** — Clean comparison table showing daytime vs evening/weekend hourly rates

6. **Drinks & Menu** — Tabbed/categorized digital menu (Beers, Spirits, Soft Drinks, Snacks) with item names and prices

7. **Booking System** *(core feature — detailed below)*

8. **FAQ** — Collapsible accordion for cancellation policy, dress code, equipment rental

9. **Contact & Hours** — Map placeholder, opening hours, and live Open/Closed status indicator

---

## Core Feature: Booking System

- **Date picker** to select booking date
- **Time slot selector** respecting opening hours (14:00–02:00 daily)
- **Visual table grid** — 10 numbered tables displayed as a grid, color-coded green (available) / red (occupied)
- **Duration selector** — 1, 2, 3, or more hours
- **"Full House" indicator** when all tables are booked for selected time
- **Booking form** — Name, email, phone fields with validation
- **Confirmation popup** on successful booking
- All bookings stored in local state (no backend initially — can be connected to Supabase later)

---

## Added Value Widgets

- **Real-time clock widget** in header/footer showing current time + Open/Closed status
- **Sticky mobile booking bar** fixed at bottom with quick "Book Now" action
- **Smooth scroll animations** and neon hover effects throughout

---

## Design System

- **Dark theme**: Background charcoal (`#1a1a2e`), deep green accents (`#0f3d0f`), gold neon highlights (`#d4af37`), electric blue accents (`#00d4ff`)
- **Typography**: Clean sans-serif, large hero text
- **Mobile-responsive** throughout
- **Lucide icons** for all iconography

