export const seed = {
  name: "Divan",
  accounts: [
    ["Pay balance", 487030],
    ["Chase Total Checking", 1824050],
    ["Wells Fargo Savings", 145000],
  ],
  people: [
    "Rachel Moore",
    "Mike Chen",
    "Jenna Lee",
    "Chris Park",
    "Katie Jones",
  ],
  cards: [{ num: "4821", online: true }],
  goals: [
    ["Japan in April", 175000, 500000],
    ["New laptop", 155000, 250000],
  ],
  groups: [],
  bills: [
    ["Internet", 6500],
    ["Electricity", 8400],
  ],
  hold: {},
  budget: 350000,
  tx: [
    ["Blue Bottle Coffee", -650, "Food & drink", "8:12 AM"],
    ["Rachel Moore", 12000, "Received", "8:40 AM"],
    ["Uber", -1840, "Transport", "Yesterday"],
    ["Rent", -200000, "Housing", "3 days ago"],
    ["Studio North", 396510, "Salary", "5 days ago"],
    ["Market", -81970, "Shopping", "6 days ago"],
  ],
};
export const newWallet = () =>
  structuredClone({
    ...seed,
    scheduled: [],
    debt: 0,
    claimed: 0,
    dark: false,
    pageDark: false,
  });
export const money = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Math.abs(n) / 100,
  );
export const sum = (arr) => arr.reduce((s, x) => s + x, 0);
export const total = (d) => sum(d.accounts.map((a) => a[1]));
export const expense = (t) =>
  t[1] < 0 && !["Move", "Save", "Buy", "Repay"].includes(t[2]);
export const spent = (d) => sum(d.tx.filter(expense).map((t) => -t[1]));
export const valid = (v) => Number.isSafeInteger(v) && v > 0 && v <= 999999999;
export const prices = {
  Apple: 20120,
  Nvidia: 13900,
  Microsoft: 41020,
  Tesla: 26510,
};
export const cents = (raw) =>
  /^\d{1,7}(\.\d{0,2})?$/.test(raw) ? Math.round(+raw * 100) : 0;
export const receipt = ([who, value, kind, date, amount, note, account]) =>
  [
    "Maya · Demo only",
    who,
    kind,
    (value < 0 ? "-" : "") + money(value || amount),
    date,
    note,
    account,
  ]
    .filter(Boolean)
    .join("\n");
export function loadWallet() {
  try {
    return { ...newWallet(), ...JSON.parse(localStorage.getItem("maya3")) };
  } catch {
    return newWallet();
  }
}
export function rewards(d) {
  return (
    Math.floor(
      sum(d.tx.filter((t) => t[2].startsWith("Card ")).map((t) => -t[1])) / 100,
    ) - d.claimed
  );
}
// A transaction is validated against a copy before any balances are published.
export function post(
  wallet,
  { kind, who, v, from = 0, to, index, note = "", channel },
  now = new Date(),
) {
  const d = structuredClone(wallet),
    account = d.accounts[from],
    request = kind === "Request";
  const credit = [
    "Add money",
    "Sell",
    "Borrow",
    "Withdraw",
    "Rewards",
  ].includes(kind);
  const need = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  need(valid(v) && account, "Enter a valid amount");
  need(credit || request || v <= account[1], "Insufficient funds");
  if (kind === "Send")
    need(
      v <= (d.verified ? 1000000 : 250000),
      "Above send limit · See Profile",
    );
  if (kind === "Move") {
    need(!!d.accounts[to] && from !== to, "Choose a different destination");
    d.accounts[to][1] += v;
    d.tx.unshift([
      account[0],
      v,
      "Moved in",
      now.toLocaleString(),
      v,
      note,
      d.accounts[to][0],
    ]);
  }
  if (kind === "Withdraw" || kind === "Save") {
    const goal = d.goals[index];
    need(goal && (kind === "Save" || goal[1] >= v), "Above saved balance");
    goal[1] += credit ? -v : v;
  }
  if (kind === "Borrow" || kind === "Repay") {
    d.debt += credit ? v : -v;
    need(
      d.debt >= 0 && d.debt <= 50000,
      "Check your outstanding balance and credit limit",
    );
  }
  if (kind === "Sell" || kind === "Buy") {
    need(Object.hasOwn(prices, who), "Unknown holding");
    d.hold[who] = (d.hold[who] || 0) + (credit ? -v : v);
    need(d.hold[who] >= 0, "Above holding");
  }
  if (kind.startsWith("Card ")) {
    const card = d.cards[index];
    need(card && !card.frozen && card[channel], "Check card controls");
    need(v <= (card.limit || 50000), "Exceeds card limit");
  }
  if (kind === "Rewards") {
    need(v <= rewards(d), "No rewards available");
    d.claimed += v;
  }
  if (kind === "Send" && index != null) d.scheduled.splice(index, 1);
  if (kind === "Bill") {
    const bill = d.bills[index];
    if (bill[3]) {
      const date = new Date(bill[2] || now);
      date.setMonth(date.getMonth() + 1);
      bill[2] = date.toLocaleDateString("en-US");
    } else d.bills.splice(index, 1);
  }
  const change = request ? 0 : credit ? v : -v;
  account[1] += change;
  d.tx.unshift([
    who,
    change,
    request ? "Requested" : kind,
    now.toLocaleString(),
    v,
    note,
    account[0],
  ]);
  return d;
}
export function download(name, text) {
  const a = document.createElement("a");
  a.download = name + ".txt";
  a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
  a.click();
}
