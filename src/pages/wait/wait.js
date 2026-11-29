// The wait page: count down (only while you're looking), ask reflection
// questions, and only then offer to continue. Closing is always one click away.

import { getSettings, getUnlocks, getHistory, isUnlockedAt } from "../../lib/storage.js";
import { findSite, webHostname } from "../../lib/domains.js";
import { formatCountdown, formatMinutes, formatClock } from "../../lib/time.js";
import { pickQuestions } from "../../lib/questions.js";
import { todayStats, lastContinuedReason } from "../../lib/stats.js";
import { MSG, send } from "../../lib/messages.js";
import { h, byId } from "../shared/dom.js";
import { startCountdown } from "./countdown.js";
import { startReflection } from "./reflection.js";

const params = new URLSearchParams(location.search);
const target = params.get("target");
const relocked = params.get("reason") === "relocked";

const ui = {
  title: byId("title"),
  subtitle: byId("subtitle"),
  target: byId("target"),
  timer: byId("timer"),
  status: byId("status"),
  info: byId("info"),
  mirror: byId("mirror"),
  reflection: byId("reflection"),
  hint: byId("hint"),
  continueBtn: byId("continue"),
  leaveBtn: byId("leave"),
};

const state = {
  site: null,
  timerDone: false,
  reflectionDone: true,   // set to false when questions are on
  answers: [],
};

// ---------- timer display ----------

function renderTime(ms, looking) {
  const text = formatCountdown(ms);
  ui.timer.textContent = text;
  ui.timer.classList.toggle("paused", !looking);
  ui.status.textContent = looking ? "" : "⏸ Paused. The timer only runs while you're on this tab.";
  document.title = `${text} · Hold on…`;
}

function onTimerDone() {
  state.timerDone = true;
  ui.timer.textContent = "0:00";
  ui.timer.classList.remove("paused");
  ui.timer.classList.add("done");
  ui.status.textContent = "";
  document.title = "Ready · Hold on…";
  updateActions();
}

function onReflectionDone(answers) {
  state.reflectionDone = true;
  state.answers = answers;
  updateActions();
}

// ---------- the two exits ----------

// After the questions, closing becomes the main (primary) action.
function updateActions() {
  const { timerDone, reflectionDone, site } = state;
  ui.continueBtn.hidden = !(timerDone && reflectionDone);
  ui.continueBtn.textContent = `Continue to ${site.domain}`;
  ui.leaveBtn.classList.toggle("primary", reflectionDone);
  ui.leaveBtn.textContent = reflectionDone ? "I'll close this tab" : "Never mind, close this tab";

  if (timerDone && !reflectionDone) ui.hint.textContent = "Time's up. Answer the questions above to continue.";
  else if (!timerDone && reflectionDone && ui.reflection.hidden === false) ui.hint.textContent = "Read your answers again while the timer finishes.";
  else if (timerDone && reflectionDone) ui.hint.textContent = "You can continue, or listen to what you just wrote.";
  else ui.hint.textContent = "";
}

async function continueToSite() {
  ui.continueBtn.disabled = true;
  try {
    await send(MSG.UNLOCK, { target, answers: state.answers });   // saved BEFORE navigating
    location.replace(target);   // replace: Back won't land on this page again
  } catch (error) {
    ui.hint.textContent = error.message;
    ui.continueBtn.disabled = false;
  }
}

async function closeThisTab() {
  ui.leaveBtn.disabled = true;
  ui.continueBtn.disabled = true;

  if (state.site) {
    try {
      await send(MSG.LOG_EVENT, { target, event: "closed", answers: state.answers });
      const { turnedBack } = todayStats(await getHistory(), state.site.domain);
      ui.hint.textContent =
        `👏 Good call. That's ${turnedBack} time${turnedBack === 1 ? "" : "s"} ` +
        `you've turned back from ${state.site.domain} today.`;
      await new Promise((resolve) => setTimeout(resolve, 1600));   // let it sink in
    } catch {
      // closing matters more than logging
    }
  }

  const tab = await chrome.tabs.getCurrent();
  if (tab) chrome.tabs.remove(tab.id);
  else window.close();
}

ui.continueBtn.addEventListener("click", continueToSite);
ui.leaveBtn.addEventListener("click", closeThisTab);

// ---------- the mirror: your own numbers and words ----------

function renderMirror(history, domain) {
  const { attempts, turnedBack } = todayStats(history, domain);
  const earlierTurnedBack = relocked ? turnedBack : Math.max(0, turnedBack - 1);   // excl. this visit
  const last = lastContinuedReason(history, domain);
  const lines = [];

  if (attempts > 1 || earlierTurnedBack > 0) {
    const turnedBackText = earlierTurnedBack > 0
      ? ` · you turned back ${earlierTurnedBack} time${earlierTurnedBack === 1 ? "" : "s"}.`
      : ".";
    lines.push(h("p", {},
      relocked ? `Today: ${attempts} attempt${attempts === 1 ? "" : "s"}` : `Attempt #${attempts} today`,
      turnedBackText));
  }
  if (last) {
    lines.push(h("p", {},
      `Last time you continued (${formatClock(last.at)}), your reason was: `,
      h("q", {}, last.reason)));
  }
  ui.mirror.replaceChildren(...lines);
  ui.mirror.hidden = lines.length === 0;
}

// ---------- start ----------

async function init() {
  const hostname = target && webHostname(target);
  if (!hostname) {
    ui.target.textContent = "(nothing to open)";
    ui.timer.hidden = true;
    return;
  }
  ui.target.textContent = target;

  const [settings, unlocks] = await Promise.all([getSettings(), getUnlocks()]);
  const site = findSite(settings, hostname);

  // Removed from the list, or already unlocked (e.g. in another tab)? Go straight there.
  if (!site || isUnlockedAt(unlocks, site.domain)) {
    location.replace(target);
    return;
  }
  state.site = site;

  if (relocked) {
    ui.title.textContent = "Time's up.";
    ui.subtitle.textContent = `Your time on ${site.domain} has ended. You were on`;
  } else {
    await send(MSG.LOG_EVENT, { target, event: "attempt" }).catch(() => {});
  }

  ui.info.textContent =
    `${site.domain}: ${formatMinutes(site.waitMin)} wait, then open for ` +
    `${formatMinutes(site.unlockMin)}. Closing this tab resets the timer.`;

  renderMirror(await getHistory(), site.domain);

  if (settings.askQuestions) {
    state.reflectionDone = false;
    ui.reflection.hidden = false;
    startReflection(ui.reflection, pickQuestions(), { domain: site.domain, onComplete: onReflectionDone });
  }

  updateActions();
  startCountdown(site.waitMin * 60_000, { onTick: renderTime, onDone: onTimerDone });
}

init();
