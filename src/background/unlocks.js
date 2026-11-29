// Unlocking sites after the wait, and re-locking them when time is up.

import { getSettings, getUnlocks, saveUnlocks } from "../lib/storage.js";
import { findSite, webHostname } from "../lib/domains.js";
import { sweepTabs } from "./gate.js";

const ALARM_PREFIX = "relock:";   // alarm names look like "relock:youtube.com"

export function isRelockAlarm(name) {
  return name.startsWith(ALARM_PREFIX);
}

function withoutExpired(unlocks, now) {
  return Object.fromEntries(Object.entries(unlocks).filter(([, expiresAt]) => expiresAt > now));
}

// The wait page says "done waiting for <target>". We decide which site and
// for how long from the real settings — never from what the page claims.
export async function unlock(target) {
  const hostname = webHostname(target);
  const site = hostname && findSite(await getSettings(), hostname);
  if (!site) throw new Error("This site isn't in your list anymore.");

  const now = Date.now();
  const expiresAt = now + site.unlockMin * 60_000;
  const unlocks = withoutExpired(await getUnlocks(), now);
  unlocks[site.domain] = expiresAt;
  await saveUnlocks(unlocks);

  // Same name → replaces any older alarm for this site.
  await chrome.alarms.create(ALARM_PREFIX + site.domain, { when: expiresAt });
  return { domain: site.domain, expiresAt };
}

export async function lockNow(domain) {
  const unlocks = await getUnlocks();
  delete unlocks[domain];
  await saveUnlocks(unlocks);
  await chrome.alarms.clear(ALARM_PREFIX + domain);
  await sweepTabs();
  return {};
}

// Alarms vanish when the extension reloads and may not survive a browser
// restart. Storage is the source of truth, so rebuild alarms from it.
export async function restoreUnlockAlarms() {
  const now = Date.now();
  const unlocks = withoutExpired(await getUnlocks(), now);
  await saveUnlocks(unlocks);
  for (const [domain, expiresAt] of Object.entries(unlocks)) {
    await chrome.alarms.create(ALARM_PREFIX + domain, { when: expiresAt });
  }
}
