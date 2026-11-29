// Pure functions that summarise the visit history.
//
// History entries: { at, domain, event, answers? }
//   event "attempt"   — the wait page was shown because you tried to open the site
//   event "continued" — you finished waiting and went in
//   event "closed"    — you chose "close this tab"
// Closing the tab any other way still counts as turning back
// (an attempt with no "continued" after it).

export function startOfToday(now = Date.now()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// Today's numbers for one domain, or for all sites if domain is omitted.
export function todayStats(history, domain = null, now = Date.now()) {
  const since = startOfToday(now);
  let attempts = 0;
  let continued = 0;
  for (const entry of history) {
    if (entry.at < since || (domain && entry.domain !== domain)) continue;
    if (entry.event === "attempt") attempts++;
    else if (entry.event === "continued") continued++;
  }
  return { attempts, continued, turnedBack: Math.max(0, attempts - continued) };
}

// The most recent time you continued to this site and gave a reason.
export function lastContinuedReason(history, domain) {
  for (let i = history.length - 1; i >= 0; i--) {
    const entry = history[i];
    if (entry.domain !== domain || entry.event !== "continued") continue;
    const why = entry.answers?.find((a) => a.id === "why");
    if (why) return { at: entry.at, reason: why.answer };
  }
  return null;
}
