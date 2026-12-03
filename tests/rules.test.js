import assert from "node:assert/strict";
import { test } from "node:test";
import { applyChange, isLoosening, planChange } from "../src/lib/rules.js";

function settings(sites = [{ domain: "example.test", waitMin: 5, unlockMin: 10 }]) {
  return { sites, changeDelayHours: 24, askQuestions: true };
}

test("adding a site takes effect immediately", () => {
  const site = { domain: "another.test", waitMin: 5, unlockMin: 10 };
  assert.deepEqual(planChange(settings(), { type: "addSite", ...site }), {
    immediate: [{ type: "addSite", site }],
    delayed: [],
    clear: [],
  });
});

test("removing a protected site is delayed", () => {
  const request = { type: "removeSite", domain: "example.test" };
  assert.deepEqual(planChange(settings(), request), {
    immediate: [],
    delayed: [request],
    clear: [],
  });
});

test("a mixed update applies the longer wait now and delays the longer unlock", () => {
  const domain = "example.test";
  const plan = planChange(settings(), { type: "updateSite", domain, waitMin: 8, unlockMin: 15 });
  assert.deepEqual(plan, {
    immediate: [{ type: "setSiteField", domain, field: "waitMin", value: 8 }],
    delayed: [{ type: "setSiteField", domain, field: "unlockMin", value: 15 }],
    clear: [],
  });
});

test("shortening the change delay is delayed while a site is protected", () => {
  const change = { type: "setChangeDelay", hours: 12 };
  assert.deepEqual(planChange(settings(), change), {
    immediate: [],
    delayed: [change],
    clear: [],
  });
});

test("with no protected sites, looser settings take effect immediately", () => {
  for (const change of [
    { type: "setChangeDelay", hours: 12 },
    { type: "setAskQuestions", enabled: false },
  ]) {
    assert.deepEqual(planChange(settings([]), change), {
      immediate: [change],
      delayed: [],
      clear: [],
    });
  }
});

test("applyChange updates a site without mutating the original settings", () => {
  const before = settings();
  const after = applyChange(before, {
    type: "setSiteField", domain: "example.test", field: "waitMin", value: 8,
  });
  assert.deepEqual(after, settings([{ domain: "example.test", waitMin: 8, unlockMin: 10 }]));
  assert.deepEqual(before, settings());
  assert.notStrictEqual(after, before);
  assert.notStrictEqual(after.sites[0], before.sites[0]);
});

test("applyChange removes only the requested site", () => {
  const other = { domain: "another.test", waitMin: 5, unlockMin: 10 };
  const before = settings([...settings().sites, other]);
  assert.deepEqual(
    applyChange(before, { type: "removeSite", domain: "example.test" }),
    settings([other]),
  );
  assert.equal(before.sites.length, 2);
});

test("isLoosening distinguishes settings directions and unchanged values", () => {
  for (const [field, stricter, looser] of [
    ["waitMin", 8, 5],
    ["unlockMin", 5, 10],
    ["changeDelayHours", 24, 12],
    ["askQuestions", true, false],
  ]) {
    assert.equal(isLoosening(field, stricter, looser), true, field);
    assert.equal(isLoosening(field, looser, stricter), false, field);
    assert.equal(isLoosening(field, stricter, stricter), false, field);
  }
});
