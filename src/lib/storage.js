// The ONLY module that touches chrome.storage. Everything else goes through it.
//
// What lives in chrome.storage.local:
//   settings  { sites: [{ domain, waitMin, unlockMin }], changeDelayHours, askQuestions }
//   unlocks   { [domain]: expiresAtMs }               — sites you've waited for
//   pending   [{ id, change, requestedAt, applyAt }]  — loosening changes on hold
//   history   [{ at, domain, event, answers? }]       — visits & reflections (see stats.js)
//
// Pages may READ freely. All WRITES to settings/unlocks/pending happen in the
// background service worker, so the rules in rules.js can't be bypassed.

export const DEFAULT_CHANGE_DELAY_HOURS = 24;

function defaultSettings() {
  return { sites: [], changeDelayHours: DEFAULT_CHANGE_DELAY_HOURS, askQuestions: true };
}

// ---------- settings ----------

export async function getSettings() {
  const { settings } = await chrome.storage.local.get("settings");
  return { ...defaultSettings(), ...settings };
}

export function saveSettings(settings) {
  return chrome.storage.local.set({ settings });
}

// ---------- unlocks ----------

export async function getUnlocks() {
  const { unlocks } = await chrome.storage.local.get("unlocks");
  return unlocks ?? {};
}

export function saveUnlocks(unlocks) {
  return chrome.storage.local.set({ unlocks });
}

export function isUnlockedAt(unlocks, domain, now = Date.now()) {
  return (unlocks[domain] ?? 0) > now;
}

// ---------- pending changes ----------

export async function getPending() {
  const { pending } = await chrome.storage.local.get("pending");
  return pending ?? [];
}

export function savePending(pending) {
  return chrome.storage.local.set({ pending });
}

// ---------- visit / reflection history ----------

export async function getHistory() {
  const { history } = await chrome.storage.local.get("history");
  return history ?? [];
}

export function saveHistory(history) {
  return chrome.storage.local.set({ history });
}

// ---------- change notifications (for pages that show live data) ----------

export function onStorageChange(keys, callback) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && keys.some((key) => key in changes)) callback();
  });
}
