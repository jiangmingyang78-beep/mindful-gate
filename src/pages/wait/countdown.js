// A countdown that only runs while the user is actually looking at the tab.

const TICK_MS = 250;
// Each tick may count at most this much time. Browsers throttle hidden tabs,
// so a long gap between ticks means you were away — and that mustn't count.
const MAX_CREDIT_PER_TICK_MS = 1000;

export function userIsLooking() {
  return document.visibilityState === "visible" && document.hasFocus();
}

// onTick(remainingMs, looking) runs ~4×/second; onDone() once at zero.
export function startCountdown(totalMs, { onTick, onDone }) {
  let remaining = totalMs;
  let lastTick = Date.now();
  onTick(remaining, true);

  const id = setInterval(() => {
    const now = Date.now();
    const delta = Math.min(now - lastTick, MAX_CREDIT_PER_TICK_MS);
    lastTick = now;

    const looking = userIsLooking();
    if (looking) remaining -= delta;

    if (remaining <= 0) {
      clearInterval(id);
      onDone();
    } else {
      onTick(remaining, looking);
    }
  }, TICK_MS);
}
