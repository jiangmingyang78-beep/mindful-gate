// Pure formatting helpers for durations and timestamps.

// 125000 → "2:05",  3725000 → "1:02:05"
export function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = String(totalSec % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// 45 → "45 min",  90 → "1 h 30 min",  120 → "2 h"
export function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// 0 → "no delay",  0.5 → "30 min",  1 → "1 hour",  24 → "24 hours"
export function formatHours(hours) {
  if (hours === 0) return "no delay";
  if (hours < 1) return formatMinutes(Math.round(hours * 60));
  return `${hours} hour${hours === 1 ? "" : "s"}`;
}

// Timestamp → "Nov 30, 8:01 PM" (in the user's locale)
export function formatClock(timestamp) {
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
