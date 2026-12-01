// Sends a booking to a Google Apps Script web app, which appends one row to the
// "Bookings" Google Sheet. That's all it does — no email, no calendar, no Meet link.
// With no URL configured the page stays in demo mode and nothing is sent.
const WEBHOOK_URL = import.meta.env.VITE_BOOKING_WEBHOOK_URL;

export const LIVE = Boolean(WEBHOOK_URL);

// There is no backend to notify any more, so the one-tap "confirm" flow is off.
export const CAN_AUTO_CONFIRM = false;

const startOf = (booking) => {
  const start = new Date(booking.date);
  start.setHours(booking.time[0], booking.time[1], 0, 0);
  return start;
};

// Booking ID = "#" + first 3 letters of the name + ddMM of the call date.
// Generated here (not server-side) because the Apps Script doesn't reply to the browser.
const bookingIdFor = (name, start) => {
  const letters = (name || "").replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase() || "XXX";
  const dd = String(start.getDate()).padStart(2, "0");
  const mm = String(start.getMonth() + 1).padStart(2, "0");
  return `#${letters}${dd}${mm}`;
};

// Kept so existing imports keep working; there's nothing to confirm with now.
export async function confirmBooking() {
  return false;
}

export async function submitBooking(booking, honeypot = "") {
  if (!LIVE) return {};
  if (honeypot) return {}; // hidden field filled → bot, drop it silently

  const start = startOf(booking);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const bookingId = bookingIdFor(booking.name, start);

  const body = new URLSearchParams({
    bookingId,
    name: booking.name,
    email: booking.email,
    service: booking.service.title,
    callType: booking.callType,
    note: booking.note,
    start: start.toISOString(),
    end: end.toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });

  // Apps Script web apps don't send CORS headers, so we post in "no-cors" mode:
  // the row is written to the Sheet, but the browser can't read the reply. That's
  // fine here — we already have the booking ID, and there's nothing else to read back.
  try {
    await fetch(WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      body,
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    throw new Error("Couldn't reach the booking service. Check your connection and try again.");
  }

  return { meetLink: null, bookingId };
}
