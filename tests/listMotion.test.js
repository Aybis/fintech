import test from "node:test";
import assert from "node:assert/strict";
import { createListMotion, keyedRows } from "../src/lib/listMotion.js";

function fixture(size, reduced = false) {
  const calls = [];
  const node = (id) => ({
    id,
    tagName: "BUTTON",
    animate(frames, timing) {
      const call = {
        id,
        frames,
        timing,
        cancel() {
          this.cancelled = true;
        },
      };
      calls.push(call);
      return call;
    },
  });
  const rows = Array.from({ length: size }, (_, i) => node(i));
  const list = node("list");
  const motion = createListMotion(list, { matches: reduced });
  function show(items) {
    list.children = items;
    items.forEach((item, i) => (item.offsetTop = i * 60));
    list.offsetHeight = items.length * 60;
    motion.update();
    return calls.splice(0);
  }
  return { rows, show, motion };
}

test("initial stagger overlaps four 220 ms entries and leaves the rest visible", () => {
  const { rows, show } = fixture(40);
  const calls = show(rows);
  assert.deepEqual(
    calls.map((x) => x.id),
    [0, 1, 2, 3],
  );
  assert.deepEqual(
    calls.map((x) => x.timing.delay),
    [0, 40, 80, 120],
  );
  for (const { frames, timing } of calls) {
    assert.deepEqual(frames, [
      { translate: "0px 7px", opacity: 0 },
      { translate: "0px 0px", opacity: 1 },
    ]);
    assert.equal(timing.duration, 220);
    assert.equal(timing.easing, "ease-out");
    assert.equal(timing.fill, "backwards");
  }
  assert.deepEqual(show(rows), []);
});

test("filter and sort move retained rows without replaying the entrance", () => {
  const { rows, show } = fixture(6);
  show(rows).forEach((a) => a.onfinish());
  const filtered = show([rows[1], rows[4]]);
  assert.deepEqual(
    filtered.map((x) => x.id),
    ["list", 1, 4],
  );
  assert.deepEqual(filtered[0].frames, [
    { height: "360px" },
    { height: "120px" },
  ]);
  assert.deepEqual(
    filtered.slice(1).map((x) => x.frames[0].translate),
    ["0px 60px", "0px 180px"],
  );
  filtered.forEach((a) => a.onfinish());
  const sorted = show([rows[4], rows[1]]);
  assert.deepEqual(
    sorted.map((x) => x.frames[0].translate),
    ["0px 60px", "0px -60px"],
  );
  assert.ok(
    sorted.every((x) => !x.timing.delay && x.frames[0].opacity === undefined),
  );
});

test("stopping cancels pending items and reduced motion skips all effects", () => {
  const { motion, rows, show } = fixture(8);
  const active = show(rows);
  motion.stop();
  assert.ok(active.every((x) => x.cancelled));
  const reduced = fixture(5, true);
  assert.deepEqual(reduced.show(reduced.rows), []);
  assert.deepEqual(reduced.show(reduced.rows.slice(2)), []);
});

test("list keys survive filtering and sorting without collisions for duplicates", () => {
  const tx = [
    ["A", 5],
    ["B", 9],
    ["B", 9],
    ["C", 5],
  ];
  const original = keyedRows(tx).map((r) => r.key);
  assert.equal(new Set(original).size, 4);
  assert.deepEqual(
    keyedRows([tx[3], tx[1], tx[2]]).map((r) => r.key),
    [original[3], original[1], original[2]],
  );
});
