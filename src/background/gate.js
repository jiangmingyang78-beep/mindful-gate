// The gatekeeper: decides whether a URL is locked and sends tabs to the wait page.

import { getSettings, getUnlocks, isUnlockedAt } from "../lib/storage.js";
import { findSite, webHostname } from "../lib/domains.js";

const WAIT_PAGE_URL = chrome.runtime.getURL("src/pages/wait/wait.html");

// reason "relocked": the tab was already on the site and its time ran out
// (shown differently, and not counted as a new attempt).
export function waitPageUrl(target, reason = null) {
  const url = `${WAIT_PAGE_URL}?target=${encodeURIComponent(target)}`;
  return reason ? `${url}&reason=${reason}` : url;
}

async function loadGateState() {
  const [settings, unlocks] = await Promise.all([getSettings(), getUnlocks()]);
  return { settings, unlocks };
}

// Is this URL on a listed site that isn't currently unlocked?
function isLocked(url, { settings, unlocks }, now = Date.now()) {
  const hostname = webHostname(url);
  if (!hostname) return false;
  const site = findSite(settings, hostname);
  return Boolean(site) && !isUnlockedAt(unlocks, site.domain, now);
}

async function sendToWaitPage(tabId, target, reason = null) {
  try {
    await chrome.tabs.update(tabId, { url: waitPageUrl(target, reason) });
  } catch {
    // Tab was closed meanwhile, or it's an invisible prerender tab
    // (handled when it's swapped in — see checkTab / onTabReplaced).
  }
}

// webNavigation listener (normal loads + single-page-app URL changes).
export async function checkNavigation(details) {
  if (details.frameId !== 0) return;          // main page only, not embedded frames
  if (!webHostname(details.url)) return;      // cheap exit before reading storage
  if (isLocked(details.url, await loadGateState())) {
    await sendToWaitPage(details.tabId, details.url);
  }
}

// Check one tab by id (used when Chrome swaps a prerendered tab in).
export async function checkTab(tabId) {
  let tab;
  try {
    tab = await chrome.tabs.get(tabId);
  } catch {
    return;
  }
  if (tab.url && isLocked(tab.url, await loadGateState())) {
    await sendToWaitPage(tab.id, tab.url);
  }
}

// Send EVERY open tab that's on a locked site to the wait page.
// Called when an unlock expires, on "Lock now", after stricter changes, and on startup.
export async function sweepTabs() {
  const state = await loadGateState();
  const now = Date.now();
  const tabs = await chrome.tabs.query({});
  await Promise.all(
    tabs
      .filter((tab) => tab.url && isLocked(tab.url, state, now))
      .map((tab) => sendToWaitPage(tab.id, tab.url, "relocked"))
  );
}
