// Records visits and reflection answers (stored locally only; see lib/stats.js).

import { getSettings, getHistory, saveHistory } from "../lib/storage.js";
import { findSite, webHostname } from "../lib/domains.js";

const EVENTS = new Set(["attempt", "continued", "closed"]);
const KEEP_DAYS = 30;
const MAX_ENTRIES = 1000;
const DAY_MS = 86_400_000;

// Keep only plain, size-limited strings from whatever the page sent.
function cleanAnswers(answers) {
  if (!Array.isArray(answers)) return undefined;
  const cleaned = answers.slice(0, 12).map((a) => ({
    id: String(a?.id ?? "").slice(0, 40),
    question: String(a?.question ?? "").slice(0, 300),
    answer: String(a?.answer ?? "").slice(0, 1000),
  }));
  return cleaned.length ? cleaned : undefined;
}

export async function logEvent({ target, event, answers }) {
  if (!EVENTS.has(event)) throw new Error(`Unknown event: ${event}`);
  const hostname = webHostname(target);
  const site = hostname && findSite(await getSettings(), hostname);
  if (!site) return {};   // not a listed site (anymore) — nothing to record

  const now = Date.now();
  const entry = { at: now, domain: site.domain, event };
  const cleaned = cleanAnswers(answers);
  if (cleaned) entry.answers = cleaned;

  const history = (await getHistory()).filter((e) => e.at >= now - KEEP_DAYS * DAY_MS);
  history.push(entry);
  await saveHistory(history.slice(-MAX_ENTRIES));
  return {};
}

export async function clearHistory() {
  await saveHistory([]);
  return {};
}
