// THE RULES of Mindful Gate, as pure functions (no chrome.* calls, easy to test).
//
//   Stricter changes apply immediately:
//     add a site · longer wait · shorter unlock · longer change delay ·
//     reflection questions on · cancel a pending change
//   Looser changes wait `changeDelayHours` before they apply:
//     remove a site · shorter wait · longer unlock · shorter change delay ·
//     reflection questions off
//   Nothing is protected yet (no sites) or delay is 0 → everything applies immediately.
//   Latest intent wins: a new request for the same thing replaces its pending change.
//
// A user "request" (what the settings page asks for):
//   { type: "addSite", domain, waitMin, unlockMin }
//   { type: "removeSite", domain }
//   { type: "updateSite", domain, waitMin, unlockMin }
//   { type: "setChangeDelay", hours }
//   { type: "setAskQuestions", enabled }
//
// is planned into atomic "changes":
//   { type: "addSite", site }
//   { type: "removeSite", domain }
//   { type: "setSiteField", domain, field, value }   // field: "waitMin" | "unlockMin"
//   { type: "setChangeDelay", hours }
//   { type: "setAskQuestions", enabled }

import { normalizeDomain, domainMatches } from "./domains.js";
import { formatMinutes, formatHours } from "./time.js";

export const LIMITS = Object.freeze({
  waitMin:          { min: 1, max: 240,  label: "Wait time" },
  unlockMin:        { min: 1, max: 1440, label: "Unlock time" },
  changeDelayHours: { min: 0, max: 168,  label: "Change delay" },
});

// +1: a bigger value is stricter.  -1: a smaller value is stricter.
// (Booleans compare as numbers: true > false, so "on" is stricter for askQuestions.)
const STRICTER_WHEN = Object.freeze({ waitMin: +1, unlockMin: -1, changeDelayHours: +1, askQuestions: +1 });

export function isLoosening(field, oldValue, newValue) {
  return STRICTER_WHEN[field] > 0 ? newValue < oldValue : newValue > oldValue;
}

// Validates a user-entered number; throws a readable Error if it's out of range.
export function validateNumber(field, value) {
  const { min, max, label } = LIMITS[field];
  const n = Number(value);
  if (value === "" || value == null || !Number.isFinite(n) || n < min || n > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }
  // Minutes are whole numbers; the delay (hours) may be fractional, e.g. 0.5.
  return field === "changeDelayHours" ? n : Math.round(n);
}

function requireSite(settings, domain) {
  const site = settings.sites.find((s) => s.domain === domain);
  if (!site) throw new Error(`${domain} isn't in your list.`);
  return site;
}

// A stable identity for "the thing a change touches". Two changes with the
// same key compete; the newer one replaces the older pending one.
export function pendingKey(change) {
  switch (change.type) {
    case "addSite":        return `site:${change.site.domain}:add`;
    case "removeSite":     return `site:${change.domain}:remove`;
    case "setSiteField":   return `site:${change.domain}:${change.field}`;
    case "setChangeDelay": return "changeDelay";
    case "setAskQuestions": return "askQuestions";
    default:               return `unknown:${change.type}`;
  }
}

// Decide what a request does.
// Returns { immediate: change[], delayed: change[], clear: key[] }
//   clear = pending keys to drop because the user set the value back to what it is now.
export function planChange(settings, request) {
  const plan = { immediate: [], delayed: [], clear: [] };
  const isProtected = settings.sites.length > 0 && settings.changeDelayHours > 0;

  const route = (change, loosening) => {
    (isProtected && loosening ? plan.delayed : plan.immediate).push(change);
  };

  switch (request.type) {
    case "addSite": {
      const domain = normalizeDomain(request.domain ?? "");
      if (!domain) throw new Error("That doesn't look like a valid site.");
      const overlap = settings.sites.find(
        (s) => domainMatches(domain, s.domain) || domainMatches(s.domain, domain)
      );
      if (overlap) {
        throw new Error(
          overlap.domain === domain
            ? `${domain} is already in your list.`
            : `${domain} overlaps with ${overlap.domain}, which is already in your list.`
        );
      }
      const site = {
        domain,
        waitMin: validateNumber("waitMin", request.waitMin),
        unlockMin: validateNumber("unlockMin", request.unlockMin),
      };
      route({ type: "addSite", site }, false);
      break;
    }

    case "removeSite": {
      const site = requireSite(settings, request.domain);
      route({ type: "removeSite", domain: site.domain }, true);
      break;
    }

    case "updateSite": {
      const site = requireSite(settings, request.domain);
      for (const field of ["waitMin", "unlockMin"]) {
        if (request[field] === undefined) continue;
        const value = validateNumber(field, request[field]);
        const change = { type: "setSiteField", domain: site.domain, field, value };
        if (value === site[field]) {
          plan.clear.push(pendingKey(change));   // back to current value → drop pending
        } else {
          route(change, isLoosening(field, site[field], value));
        }
      }
      break;
    }

    case "setChangeDelay": {
      const value = validateNumber("changeDelayHours", request.hours);
      const change = { type: "setChangeDelay", hours: value };
      if (value === settings.changeDelayHours) {
        plan.clear.push(pendingKey(change));
      } else {
        route(change, isLoosening("changeDelayHours", settings.changeDelayHours, value));
      }
      break;
    }

    case "setAskQuestions": {
      if (typeof request.enabled !== "boolean") throw new Error("Expected on or off.");
      const change = { type: "setAskQuestions", enabled: request.enabled };
      if (request.enabled === settings.askQuestions) {
        plan.clear.push(pendingKey(change));
      } else {
        route(change, isLoosening("askQuestions", settings.askQuestions, request.enabled));
      }
      break;
    }

    default:
      throw new Error(`Unknown request: ${request.type}`);
  }

  return plan;
}

// Apply one change to settings. Pure: returns a NEW settings object.
// A change that no longer makes sense (e.g. its site is gone) is a no-op.
export function applyChange(settings, change) {
  const next = { ...settings, sites: settings.sites.map((s) => ({ ...s })) };

  switch (change.type) {
    case "addSite":
      if (!next.sites.some((s) => s.domain === change.site.domain)) {
        next.sites.push({ ...change.site });
      }
      break;
    case "removeSite":
      next.sites = next.sites.filter((s) => s.domain !== change.domain);
      break;
    case "setSiteField": {
      const site = next.sites.find((s) => s.domain === change.domain);
      if (site) site[change.field] = change.value;
      break;
    }
    case "setChangeDelay":
      next.changeDelayHours = change.hours;
      break;
    case "setAskQuestions":
      next.askQuestions = change.enabled;
      break;
  }
  return next;
}

// Human-readable text for a change.
export function describeChange(change) {
  switch (change.type) {
    case "addSite":
      return `Add ${change.site.domain} (wait ${formatMinutes(change.site.waitMin)}, ` +
             `unlock ${formatMinutes(change.site.unlockMin)})`;
    case "removeSite":
      return `Remove ${change.domain}`;
    case "setSiteField":
      return `${change.domain}: ${LIMITS[change.field].label.toLowerCase()} → ${formatMinutes(change.value)}`;
    case "setChangeDelay":
      return `Change delay → ${formatHours(change.hours)}`;
    case "setAskQuestions":
      return `Reflection questions → ${change.enabled ? "on" : "off"}`;
    default:
      return "Unknown change";
  }
}
