import test from "node:test";
import assert from "node:assert/strict";
import {
  post,
  newWallet,
  spent,
  total,
  cents,
  rewards,
  prices,
} from "../src/lib/wallet.js";
import { screens, reel, journeys } from "../src/lib/catalog.js";
const tx = (d, kind, v, params = {}) =>
  post(d, { kind, v, who: "Rachel Moore", ...params });
test("all carousel and flow destinations are in the 36-screen catalog", () => {
  assert.equal(screens.length, 36);
  for (const key of [...reel, ...journeys.flatMap((j) => j[1])])
    assert.ok(screens.includes(key), key);
});
test("decimal input is represented in whole cents", () => {
  assert.equal(cents("10.10"), 1010);
  for (const x of ["-", "1.002", "1e3", "-3.14", ""]) assert.equal(cents(x), 0);
});
test("a send changes one account, balance, spending and activity exactly once", () => {
  const d = newWallet(),
    next = tx(d, "Send", 1200);
  assert.equal(total(next), 2454880);
  assert.equal(spent(next) - spent(d), 1200);
  assert.equal(next.tx[0][1], -1200);
  assert.equal(next.tx.length, d.tx.length + 1);
  assert.equal(total(d), 2456080);
});
test("invalid and over-limit payments do not mutate the wallet", () => {
  const d = newWallet();
  for (const x of [0, -1, 1.1, NaN, 250001])
    assert.throws(() => tx(d, "Send", x));
  d.verified = true;
  assert.throws(() => tx(d, "Send", 487031), /Insufficient/);
  assert.equal(total(d), 2456080);
});
test("internal moves preserve total and spending", () => {
  const d = newWallet(),
    next = tx(d, "Move", 12345, { to: 1 });
  assert.equal(total(next), total(d));
  assert.equal(spent(next), spent(d));
  assert.equal(next.accounts[1][1], d.accounts[1][1] + 12345);
  assert.throws(() => tx(d, "Move", 1, { to: 0 }));
});
test("requests are pending until settled", () => {
  const d = newWallet(),
    next = tx(d, "Request", 500);
  assert.equal(total(d), total(next));
  assert.equal(next.tx[0][1], 0);
  assert.equal(next.tx[0][4], 500);
});
test("frozen cards and card limits prevent purchases, rewards cannot be redeemed twice", () => {
  const d = newWallet(),
    card = { channel: "online", index: 0 };
  d.cards[0].frozen = true;
  assert.throws(() => tx(d, "Card 4821", 1000, card));
  d.cards[0].frozen = false;
  assert.throws(() => tx(d, "Card 4821", 50001, card));
  const paid = tx(d, "Card 4821", 1000, card);
  assert.equal(rewards(paid), 10);
  const claimed = tx(paid, "Rewards", 10);
  assert.equal(rewards(claimed), 0);
  assert.throws(() => tx(claimed, "Rewards", 10));
});
test("saving and withdrawing preserve goal and account totals", () => {
  const d = newWallet(),
    x = tx(d, "Save", 15000, { index: 0 });
  assert.equal(x.goals[0][1], d.goals[0][1] + 15000);
  assert.throws(() => tx(x, "Withdraw", 200000, { index: 0 }));
  assert.equal(total(tx(x, "Withdraw", 15000, { index: 0 })), total(d));
});
test("sales and repayments are bounded by holdings and debt", () => {
  const d = newWallet(),
    apple = { who: "Apple" };
  const bought = tx(d, "Buy", prices.Apple, apple);
  assert.throws(() => tx(bought, "Sell", prices.Apple + 1, apple));
  assert.equal(total(tx(bought, "Sell", prices.Apple, apple)), total(d));
  assert.throws(() => tx(d, "Borrow", 50001));
  const loan = tx(d, "Borrow", 20000);
  assert.throws(() => tx(loan, "Repay", 20001));
  assert.equal(tx(loan, "Repay", 20000).debt, 0);
});
test("bills and scheduled payments leave the queue after successful confirmation", () => {
  const d = newWallet();
  d.scheduled.push({ name: "Rachel", v: 1200, date: "2028-05-05" });
  assert.equal(tx(d, "Send", 1200, { index: 0 }).scheduled.length, 0);
  assert.equal(tx(d, "Bill", 6500, { index: 0 }).bills.length, 1);
});
