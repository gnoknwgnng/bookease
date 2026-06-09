import { format, isToday, isPast, startOfDay } from 'date-fns';

/**
 * Format a JS Date to "YYYY-MM-DD" string.
 */
export function formatDate(date) {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Format a JS Date to a readable string, e.g. "Monday, June 15, 2026".
 */
export function formatDateDisplay(date) {
  return format(date, 'EEEE, MMMM d, yyyy');
}

/**
 * Returns true if the given date is past (before today's start).
 */
export function isPastDate(date) {
  return isPast(startOfDay(date)) && !isToday(date);
}

/**
 * Given a list of bookings and a date string (YYYY-MM-DD),
 * return the set of booked time slots for that date.
 */
export function getBookedSlotsForDate(bookings, dateStr) {
  const booked = new Set();
  bookings.forEach((booking) => {
    const bookingDate = getField(booking, ['date']);
    const bookingTime = getField(booking, ['timeSlot', 'time slot', 'timeslot', 'time']);
    if (bookingDate === dateStr && bookingTime) {
      booked.add(String(bookingTime).trim());
    }
  });
  return booked;
}

/**
 * Returns dates that have at least one booking (for calendar dot indicators).
 */
export function getDatesWithBookings(bookings) {
  const dates = new Set();
  bookings.forEach((b) => {
    const d = getField(b, ['date']);
    if (d) dates.add(d);
  });
  return dates;
}

function getField(row, names) {
  if (!row || typeof row !== 'object') return '';

  const wanted = new Set(names.map(normaliseKey));
  const match = Object.entries(row).find(([key]) => wanted.has(normaliseKey(key)));

  return match ? match[1] : '';
}

function normaliseKey(key) {
  return String(key).toLowerCase().replace(/[\s_-]/g, '');
}
