// ── Dev proxy path (used in development via Vite proxy) ──────────────────────
// The Vite dev server proxies /api/gas → GAS URL, bypassing browser CORS.
export const API_URL = '/api/gas';

// ── Direct GAS URL (for reference / production use) ──────────────────────────
export const GAS_DIRECT_URL =
  'https://script.google.com/macros/s/AKfycbyegzEK073C-GO5OFTQJpPXIP5oPz5t7xKOMPReBsJrBTb4TvyoPLmy9zMHmClI4fvrbw/exec';

// All available time slots
export const TIME_SLOTS = [
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  // 1:00 PM – 2:00 PM is lunch break (not listed)
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
];

export const MORNING_SLOTS = ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'];
export const AFTERNOON_SLOTS = ['02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM'];
