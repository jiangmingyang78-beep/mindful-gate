// Service worker entry point: only wires browser events to modules.
//
// Every listener is registered synchronously at the top level, so it's in
// place each time Chrome wakes this worker up for an event.

import { checkNavigation, checkTab, sweepTabs } from "./gate.js";
import { isRelockAlarm, restoreUnlockAlarms } from "./unlocks.js";
import { PENDING_ALARM, applyDuePending, restorePendingAlarm } from "./changes.js";
import { handleMessage } from "./router.js";
import { serialized } from "./queue.js";

// ---- Gatekeeping ----
chrome.webNavigation.onBeforeNavigate.addListener(checkNavigation);       // normal page loads
chrome.webNavigation.onHistoryStateUpdated.addListener(checkNavigation);  // YouTube-style in-page navigation
chrome.webNavigation.onTabReplaced.addListener(({ tabId }) => checkTab(tabId)); // prerendered tab swapped in

// ---- Timers ----
chrome.alarms.onAlarm.addListener((alarm) => {
  if (isRelockAlarm(alarm.name)) {
    sweepTabs();
  } else if (alarm.name === PENDING_ALARM) {
    serialized(applyDuePending);
  }
});

// ---- Messages from our pages ----
chrome.runtime.onMessage.addListener(handleMessage);

// ---- Startup / install / reload ----
async function boot() {
  await serialized(async () => {
    await restorePendingAlarm();
    await restoreUnlockAlarms();
  });
  await sweepTabs();
}

chrome.runtime.onStartup.addListener(boot);
chrome.runtime.onInstalled.addListener((details) => {
  boot();
  if (details.reason === "install") chrome.runtime.openOptionsPage();   // first-run setup
});
