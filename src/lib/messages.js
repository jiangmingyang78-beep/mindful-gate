// Message types pages send to the background, and a helper to send them.

export const MSG = Object.freeze({
  UNLOCK: "unlock",                  // { target, answers }  wait page: "I waited, let me in"
  LOG_EVENT: "logEvent",             // { target, event, answers }  wait page: attempt / closed
  CLEAR_HISTORY: "clearHistory",     // {}              settings page: wipe reflection history
  LOCK_NOW: "lockNow",               // { domain }      popup: end an unlock early
  REQUEST_CHANGE: "requestChange",   // { request }     settings page: change something
  CANCEL_PENDING: "cancelPending",   // { id }          settings page: drop a pending change
  SYNC: "sync",                      // {}              apply any due pending changes now
});

// Sends a message and returns the reply. Throws an Error with the
// background's message if it reports { ok: false }.
export async function send(type, payload = {}) {
  const reply = await chrome.runtime.sendMessage({ type, ...payload });
  if (!reply?.ok) {
    throw new Error(reply?.error ?? "The extension didn't respond. Try reloading it.");
  }
  return reply;
}
