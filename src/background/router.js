// Routes messages from our pages to the right handler.
// Every reply is { ok: true, ...result } or { ok: false, error }.

import { MSG } from "../lib/messages.js";
import { serialized } from "./queue.js";
import { unlock, lockNow } from "./unlocks.js";
import { requestChange, cancelPending, applyDuePending } from "./changes.js";
import { logEvent, clearHistory } from "./history.js";

const HANDLERS = {
  [MSG.UNLOCK]: async (msg) => {
    const result = await unlock(msg.target);
    await logEvent({ target: msg.target, event: "continued", answers: msg.answers });
    return result;
  },
  [MSG.LOG_EVENT]:      (msg) => logEvent(msg),
  [MSG.CLEAR_HISTORY]:  () => clearHistory(),
  [MSG.LOCK_NOW]:       (msg) => lockNow(msg.domain),
  [MSG.REQUEST_CHANGE]: (msg) => requestChange(msg.request),
  [MSG.CANCEL_PENDING]: (msg) => cancelPending(msg.id),
  [MSG.SYNC]:           async () => ({}),
};

export function handleMessage(message, sender, sendResponse) {
  const handler = HANDLERS[message?.type];
  if (!handler || sender.id !== chrome.runtime.id) return false;   // not ours

  serialized(async () => {
    await applyDuePending();   // always act on up-to-date settings
    return handler(message);
  }).then(
    (result) => sendResponse({ ok: true, ...result }),
    (error) => sendResponse({ ok: false, error: error.message })
  );

  return true;   // we'll call sendResponse asynchronously
}
