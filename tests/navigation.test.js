import { test } from "node:test";
import assert from "node:assert/strict";
import { startNavigation, navigate } from "../src/lib/navigation.js";
import { screens } from "../src/lib/catalog.js";

const start = (list = ["Home"]) => startNavigation({ list, index: 0 });
const go = (state, name, params = {}) =>
  navigate(state, { type: "go", name, params });
const back = (state) => navigate(state, { type: "back" });
const step = (state, delta) => navigate(state, { type: "step", delta });

test("Back and Edit return to the same mounted amount screen without extra history", () => {
  const amount = go(start(), "Add money");
  const review = go(amount, "Review payment", { kind: "Add money", v: 1200 });
  assert.equal(review.transition.kind, "forward");
  assert.equal(review.transition.from, amount.stack.at(-1));
  for (const edit of [
    back(review),
    go(review, "Amount", review.stack.at(-1).params),
  ]) {
    assert.equal(edit.transition.kind, "back");
    assert.equal(edit.stack.at(-1), amount.stack.at(-1));
    assert.equal(back(edit).stack.at(-1).name, "Home");
  }
});

test("tabs use their visual order, ignore reselection, and restore the selected card", () => {
  const cards = go(start(), "Cards");
  assert.equal(cards.transition.kind, "tab-right");
  assert.equal(go(cards, "Cards"), cards);
  assert.equal(go(cards, "Home").transition.kind, "tab-left");
  const controls = go(cards, "Controls", { index: 1 });
  assert.equal(go(controls, "Cards", { index: 1 }).stack[0], cards.stack[0]);
});

test("gallery paging goes both ways across all screens and never wraps at the ends", () => {
  let state = start(screens);
  assert.equal(step(state, -1), state);
  for (let i = 1; i < screens.length; i++) {
    const next = step(state, 1);
    assert.equal(next.stack[0].name, screens[i]);
    assert.equal(
      next.transition.kind,
      screens[i] === "Activity" ? "activity" : "next",
    );
    assert.equal(next.transition.from, state.stack[0]);
    assert.equal(
      step(next, -1).transition.kind,
      screens[i - 1] === "Activity" ? "activity" : "previous",
    );
    state = next;
  }
  assert.equal(step(state, 1), state);
});

test("a stale animation cannot remove the next transition", () => {
  const first = go(start(), "Services");
  const second = go(first, "Groups");
  const detail = go(second, "Groups", { index: 0 });
  assert.notEqual(second.stack.at(-1).id, detail.stack.at(-1).id);
  assert.equal(
    navigate(detail, { type: "finish", serial: first.serial }),
    detail,
  );
  assert.equal(
    navigate(detail, { type: "finish", serial: detail.serial }).transition,
    null,
  );
});

test("finishing a payment clears prior forms and Back from a standalone screen opens Home", () => {
  const review = start(["Review payment"]);
  const done = go(review, "Completed");
  assert.equal(done.stack.length, 1);
  assert.equal(done.transition.kind, "complete");
  assert.equal(back(done).stack[0].name, "Home");
  assert.equal(
    go(review, "Amount", { kind: "Send" }).stack[0].params.kind,
    "Send",
  );
});

test("Activity always appears as a single view and retains the list on return", () => {
  for (const entry of ["Home", "Cards", "Profile", "Insights"]) {
    const activity = go(start([entry]), "Activity");
    assert.equal(activity.transition.kind, "activity");
    const details = go(activity, "Transaction details", { index: 1 });
    const returned = back(details);
    assert.equal(returned.transition.kind, "activity");
    assert.equal(returned.stack.at(-1), activity.stack.at(-1));
  }
});
