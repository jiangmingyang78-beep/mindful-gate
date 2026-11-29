// Settings changes: apply stricter ones now, hold looser ones as "pending"
// until their time comes. The rules themselves live in lib/rules.js.

import { getSettings, saveSettings, getPending, savePending } from "../lib/storage.js";
import { planChange, applyChange, pendingKey, describeChange } from "../lib/rules.js";
import { sweepTabs } from "./gate.js";

export const PENDING_ALARM = "apply-pending-changes";
const HOUR_MS = 3_600_000;

export async function requestChange(request) {
  const settings = await getSettings();
  const plan = planChange(settings, request);   // throws a readable Error if invalid
  const now = Date.now();

  // 1. Stricter parts: apply right away.
  const nextSettings = plan.immediate.reduce(applyChange, settings);

  // 2. Latest intent wins: anything this request touches replaces older pending entries.
  const touched = new Set([
    ...plan.immediate.map(pendingKey),
    ...plan.delayed.map(pendingKey),
    ...plan.clear,
  ]);
  const pending = await getPending();
  const kept = pending.filter((p) => !touched.has(pendingKey(p.change)));

  // 3. Looser parts: queue them. The delay is the CURRENT delay — so lowering
  //    the delay itself also has to wait out the current delay.
  const applyAt = now + settings.changeDelayHours * HOUR_MS;
  const added = plan.delayed.map((change) => ({
    id: crypto.randomUUID(),
    change,
    requestedAt: now,
    applyAt,
  }));
  const nextPending = [...kept, ...added];

  await saveSettings(nextSettings);
  await savePending(nextPending);
  await schedulePendingAlarm(nextPending);
  if (plan.immediate.length > 0) await sweepTabs();   // e.g. a newly added site that's open

  return {
    applied: plan.immediate.map(describeChange),
    scheduled: added.map((p) => ({ description: describeChange(p.change), applyAt: p.applyAt })),
    replaced: pending.length - kept.length,
  };
}

// Cancelling is always allowed instantly — it can only make things stricter.
export async function cancelPending(id) {
  const pending = await getPending();
  const remaining = pending.filter((p) => p.id !== id);
  if (remaining.length === pending.length) throw new Error("That change was already applied or cancelled.");
  await savePending(remaining);
  await schedulePendingAlarm(remaining);
  return {};
}

// Apply every pending change whose time has come (oldest first).
export async function applyDuePending() {
  const now = Date.now();
  const pending = await getPending();
  const due = pending.filter((p) => p.applyAt <= now).sort((a, b) => a.applyAt - b.applyAt);
  if (due.length === 0) return;

  const settings = due.reduce((acc, p) => applyChange(acc, p.change), await getSettings());

  // Drop leftovers that point at a site that no longer exists.
  const listed = new Set(settings.sites.map((s) => s.domain));
  const remaining = pending.filter(
    (p) => p.applyAt > now && (!p.change.domain || listed.has(p.change.domain))
  );

  await saveSettings(settings);
  await savePending(remaining);
  await schedulePendingAlarm(remaining);
}

// One alarm, set for the earliest pending change.
export async function schedulePendingAlarm(pending) {
  if (pending.length === 0) {
    await chrome.alarms.clear(PENDING_ALARM);
    return;
  }
  const next = Math.min(...pending.map((p) => p.applyAt));
  await chrome.alarms.create(PENDING_ALARM, { when: next });
}

export async function restorePendingAlarm() {
  await applyDuePending();
  await schedulePendingAlarm(await getPending());
}
