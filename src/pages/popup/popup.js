// Toolbar popup: which sites are open/locked, with "Lock now".

import { getSettings, getUnlocks, getPending, onStorageChange } from "../../lib/storage.js";
import { formatCountdown } from "../../lib/time.js";
import { MSG, send } from "../../lib/messages.js";
import { h, byId } from "../shared/dom.js";

function statusText(expiresAt) {
  return `🔓 ${formatCountdown(expiresAt - Date.now())}`;
}

function siteItem(site, unlocks) {
  const expiresAt = unlocks[site.domain] ?? 0;
  const isOpen = expiresAt > Date.now();

  return h("li", {},
    h("span", { class: "domain", title: site.domain }, site.domain),
    isOpen
      ? h("span", { class: "status open", "data-expires-at": expiresAt }, statusText(expiresAt))
      : h("span", { class: "status locked" }, "🔒 locked"),
    isOpen && h("button", {
      type: "button",
      onclick: () => send(MSG.LOCK_NOW, { domain: site.domain }).catch(() => {}),
    }, "Lock now"));
}

// Full rebuild — only when stored data changes (rebuilding every second
// would swallow clicks on the buttons).
async function render() {
  const [settings, unlocks, pending] = await Promise.all([getSettings(), getUnlocks(), getPending()]);

  byId("sites").replaceChildren(
    ...(settings.sites.length
      ? settings.sites.map((site) => siteItem(site, unlocks))
      : [h("li", { class: "empty" }, "No sites yet. Add some in Settings.")])
  );

  const count = byId("pending-count");
  count.hidden = pending.length === 0;
  count.textContent = `⏳ ${pending.length} pending change${pending.length === 1 ? "" : "s"}`;
}

// Cheap per-second update of the countdowns.
function tick() {
  for (const span of document.querySelectorAll("[data-expires-at]")) {
    const expiresAt = Number(span.dataset.expiresAt);
    if (expiresAt <= Date.now()) {
      render();   // just expired → show it as locked
      return;
    }
    span.textContent = statusText(expiresAt);
  }
}

byId("open-settings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
  window.close();
});

onStorageChange(["settings", "unlocks", "pending"], render);
setInterval(tick, 1000);
render();
