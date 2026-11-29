// Settings page. It only READS storage; every change is a request to the
// background, which decides (via lib/rules.js) whether it applies now or later.

import { getSettings, getPending, getHistory, onStorageChange } from "../../lib/storage.js";
import { LIMITS, describeChange } from "../../lib/rules.js";
import { formatCountdown, formatClock, formatHours } from "../../lib/time.js";
import { todayStats } from "../../lib/stats.js";
import { MSG, send } from "../../lib/messages.js";
import { h, byId, showToast } from "../shared/dom.js";

// =====================================================================
// Talking to the background
// =====================================================================

async function request(changeRequest) {
  try {
    const reply = await send(MSG.REQUEST_CHANGE, { request: changeRequest });
    showToast(summarize(reply));
    return true;
  } catch (error) {
    showToast(error.message, "error");
    return false;
  }
}

function summarize({ applied, scheduled, replaced }) {
  const parts = [];
  if (applied.length) parts.push(`Applied now: ${applied.join("; ")}.`);
  for (const s of scheduled) parts.push(`Scheduled for ${formatClock(s.applyAt)}: ${s.description}.`);
  if (scheduled.length && replaced) parts.push("(Replaces the earlier pending change.)");
  if (!applied.length && !scheduled.length) {
    parts.push(replaced ? "Cancelled the pending change." : "Nothing changed.");
  }
  return parts.join(" ");
}

async function cancel(id) {
  try {
    await send(MSG.CANCEL_PENDING, { id });
    showToast("Pending change cancelled.");
  } catch (error) {
    showToast(error.message, "error");
  }
}

// =====================================================================
// Forms
// =====================================================================

byId("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;   // grab before await (currentTarget resets afterwards)
  const ok = await request({
    type: "addSite",
    domain: byId("add-domain").value,
    waitMin: byId("add-wait").value,
    unlockMin: byId("add-unlock").value,
  });
  if (ok) form.reset();
});

byId("delay-form").addEventListener("submit", (event) => {
  event.preventDefault();
  request({ type: "setChangeDelay", hours: byId("delay-hours").value });
});

byId("ask-questions").addEventListener("change", async (event) => {
  const enabled = event.currentTarget.checked;
  await request({ type: "setAskQuestions", enabled });
  render();   // turning off may only be scheduled, so show the real current state
});

// Two clicks to clear: the first arms the button, the second clears.
let clearArmed = null;
byId("clear-history").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  if (!clearArmed) {
    button.textContent = "Click again to clear";
    clearArmed = setTimeout(() => { button.textContent = "Clear history"; clearArmed = null; }, 4000);
    return;
  }
  clearTimeout(clearArmed);
  clearArmed = null;
  button.textContent = "Clear history";
  try {
    await send(MSG.CLEAR_HISTORY);
    showToast("Reflection history cleared.");
  } catch (error) {
    showToast(error.message, "error");
  }
});

// =====================================================================
// Rendering
// =====================================================================

function countdownText(applyAt) {
  const ms = applyAt - Date.now();
  return ms > 0 ? `in ${formatCountdown(ms)} (${formatClock(applyAt)})` : "applying…";
}

// A live countdown span; tickCountdowns() keeps it updated.
function countdown(applyAt) {
  return h("span", { class: "countdown", "data-apply-at": applyAt }, countdownText(applyAt));
}

function pendingNote(entry) {
  return h("div", { class: "note" }, `⏳ ${describeChange(entry.change)} `, countdown(entry.applyAt));
}

function numberInput(field, value) {
  const { min, max, label } = LIMITS[field];
  return h("input", { type: "number", class: "num", min, max, step: 1, value, required: true, "aria-label": label });
}

function siteRow(site, pending) {
  const waitInput = numberInput("waitMin", site.waitMin);
  const unlockInput = numberInput("unlockMin", site.unlockMin);
  const notes = pending.filter((p) => p.change.domain === site.domain).map(pendingNote);

  const save = () => request({
    type: "updateSite",
    domain: site.domain,
    waitMin: waitInput.value,
    unlockMin: unlockInput.value,
  });
  const remove = () => request({ type: "removeSite", domain: site.domain });

  return h("tr", {},
    h("td", {}, h("div", { class: "domain" }, site.domain), notes),
    h("td", {}, waitInput, " min"),
    h("td", {}, unlockInput, " min"),
    h("td", {},
      h("div", { class: "row-actions" },
        h("button", { type: "button", onclick: save }, "Save"),
        h("button", { type: "button", class: "danger", onclick: remove }, "Remove"))));
}

function renderRules(settings) {
  byId("rules-delay").textContent = formatHours(settings.changeDelayHours);
  const note = byId("mode-note");
  if (settings.sites.length === 0) {
    note.textContent = "No sites listed yet, so every change applies right away. Set your change delay now.";
    note.hidden = false;
  } else if (settings.changeDelayHours === 0) {
    note.textContent = "Change delay is 0, so every change applies right away.";
    note.hidden = false;
  } else {
    note.hidden = true;
  }
}

function renderSites(settings, pending) {
  const body = byId("sites");
  if (settings.sites.length === 0) {
    body.replaceChildren(h("tr", {}, h("td", { colSpan: 4, class: "empty" }, "No sites yet. Add one above.")));
    return;
  }
  body.replaceChildren(...settings.sites.map((site) => siteRow(site, pending)));
}

function renderDelay(settings, pending) {
  byId("delay-current").textContent = formatHours(settings.changeDelayHours);
  const input = byId("delay-hours");
  if (document.activeElement !== input) input.value = settings.changeDelayHours;
  byId("delay-pending").replaceChildren(
    ...pending.filter((p) => p.change.type === "setChangeDelay").map(pendingNote)
  );
}

function renderQuestions(settings, pending) {
  byId("ask-questions").checked = settings.askQuestions;
  byId("questions-pending").replaceChildren(
    ...pending.filter((p) => p.change.type === "setAskQuestions").map(pendingNote)
  );
}

const HISTORY_SHOWN = 25;

function historyItem(entry) {
  const why = entry.answers?.find((a) => a.id === "why");
  return h("li", {},
    h("div", { class: "meta" },
      `${formatClock(entry.at)} · ${entry.domain} `,
      entry.event === "closed"
        ? h("span", { class: "badge closed" }, "Turned back")
        : h("span", { class: "badge continued" }, "Continued")),
    why && h("p", { class: "why" }, `“${why.answer}”`),
    entry.answers?.length > 0 && h("details", {},
      h("summary", {}, "All answers"),
      h("dl", {}, entry.answers.flatMap((a) => [h("dt", {}, a.question), h("dd", {}, a.answer)]))));
}

function renderHistory(history) {
  const { attempts, continued, turnedBack } = todayStats(history);
  byId("today-summary").textContent = attempts
    ? `Today: ${attempts} attempt${attempts === 1 ? "" : "s"} · ${turnedBack} turned back · ${continued} continued.`
    : "No attempts today.";

  // Show decisions (turned back / continued), newest first.
  const decisions = history.filter((e) => e.event !== "attempt").slice(-HISTORY_SHOWN).reverse();
  byId("history").replaceChildren(
    ...(decisions.length
      ? decisions.map(historyItem)
      : [h("li", { class: "empty" }, "Nothing yet. Your answers from the wait page will show up here.")])
  );
}

function renderPending(pending) {
  const list = byId("pending");
  if (pending.length === 0) {
    list.replaceChildren(h("li", { class: "empty" }, "No pending changes."));
    return;
  }
  const sorted = [...pending].sort((a, b) => a.applyAt - b.applyAt);
  list.replaceChildren(...sorted.map((entry) =>
    h("li", {},
      h("div", { class: "what" },
        describeChange(entry.change),
        h("span", { class: "when" }, "Applies ", countdown(entry.applyAt))),
      h("button", { type: "button", onclick: () => cancel(entry.id) }, "Cancel"))));
}

async function render() {
  const [settings, pending, history] = await Promise.all([getSettings(), getPending(), getHistory()]);
  renderRules(settings);
  renderSites(settings, pending);
  renderDelay(settings, pending);
  renderQuestions(settings, pending);
  renderHistory(history);
  renderPending(pending);
}

// =====================================================================
// Live updates
// =====================================================================

// Update countdown text every second without rebuilding the page.
let syncing = false;
function tickCountdowns() {
  let somethingDue = false;
  for (const span of document.querySelectorAll("[data-apply-at]")) {
    const applyAt = Number(span.dataset.applyAt);
    span.textContent = countdownText(applyAt);
    if (applyAt <= Date.now()) somethingDue = true;
  }
  // Nudge the background to apply it now instead of waiting for its alarm.
  if (somethingDue && !syncing) {
    syncing = true;
    send(MSG.SYNC).catch(() => {}).finally(() => { syncing = false; });
  }
}

onStorageChange(["settings", "pending", "history"], render);   // re-render whenever data changes
setInterval(tickCountdowns, 1000);
send(MSG.SYNC).catch(() => {}).finally(render);
