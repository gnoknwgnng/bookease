import { API_URL } from '../config';

/**
 * Fetch all bookings directly from GAS.
 * Returns array of { date, timeSlot, name, email } objects.
 */
export async function fetchBookings() {
  try {
    // Fetch via our Vercel Serverless Function which handles GAS redirects cleanly
    const response = await fetch(`${API_URL}?action=get&t=${Date.now()}`, {
      method: 'GET',
    });

    const text = await response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.warn('GAS GET: response is not JSON. Received text:', text.substring(0, 150));
      return [];
    }

    const list =
      Array.isArray(data)        ? data :
      Array.isArray(data?.bookings) ? data.bookings :
      Array.isArray(data?.data)     ? data.data :
      Array.isArray(data?.records)  ? data.records :
      [];

    // Normalise each booking to { date: "YYYY-MM-DD", timeSlot: "HH:MM AM/PM" }
    return list.map(b => ({
      date: normaliseDate(getField(b, ['date'])),
      timeSlot: normaliseTime(getField(b, ['timeSlot', 'time slot', 'timeslot', 'time'])),
      name: String(getField(b, ['name']) ?? ''),
      email: String(getField(b, ['email']) ?? ''),
    }));
  } catch (err) {
    console.warn('fetchBookings failed:', err.message);
    return [];
  }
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

/**
 * Normalise a date value that may be:
 *  - Already "YYYY-MM-DD" string
 *  - A JS Date serialised from Google Sheets (e.g. "Mon Jun 09 2026 00:00:00 GMT+…")
 *  - A Google Sheets serial number
 */
function normaliseDate(value) {
  if (!value) return '';
  const str = String(value).trim();

  // Already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // Try parsing as a JS Date string
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    const yyyy = d.getFullYear();
    const mm   = String(d.getMonth() + 1).padStart(2, '0');
    const dd   = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  return str;
}

function normaliseTime(value) {
  const str = String(value ?? '').trim();
  
  // Try to see if this is a JS Date string (Google Sheets often returns times as Dec 30 1899)
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    // Format to "HH:MM AM/PM"
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const strHours = String(hours).padStart(2, '0');
    return `${strHours}:${minutes} ${ampm}`;
  }

  return str;
}

/**
 * Submit a new booking to GAS.
 *
 * Sends data as BOTH:
 *  (a) URL query params → GAS reads via e.parameter  (survives proxy redirect)
 *  (b) JSON body        → GAS reads via e.postData.contents (if body survives)
 *
 * Treats the booking as SUCCESSFUL as long as the sheet write worked —
 * email failures (e.g. invalid admin email) do NOT cause the frontend to show an error.
 */
export async function submitBooking(payload) {
  const queryParams = new URLSearchParams({
    name:     payload.name,
    email:    payload.email,
    phone:    payload.phone,
    purpose:  payload.purpose,
    date:     payload.date,
    timeSlot: payload.timeSlot,
  });

  const url = `${API_URL}?${queryParams.toString()}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  console.log('GAS POST response:', text.substring(0, 300));

  try {
    const json = JSON.parse(text);

    // Only fail if it's a sheet-write error (not an email error)
    if (json?.status === 'error') {
      const msg = json.message || '';

      // Email errors are non-fatal — booking was still saved to the sheet
      if (msg.includes('email') || msg.includes('recipient') || msg.includes('mail')) {
        console.warn('Booking saved but email failed (non-fatal):', msg);
        return { ok: true, emailWarning: msg };
      }

      // Any other error is a real failure
      throw new Error(msg || 'Booking failed on the server.');
    }

    return { ok: true };
  } catch (e) {
    if (e.message.startsWith('Booking failed')) throw e;
    // Non-JSON or unknown response — assume success if we got a 200
    if (response.ok) return { ok: true };
    throw new Error('Unexpected response from server.');
  }
}
