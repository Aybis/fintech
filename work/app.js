import QR from "qrcode";
import decode from "jsqr";
const $ = (x) => document.querySelector(x),
  m = $("main"),
  nav = $("nav"),
  modal = $("aside"),
  foot = $("footer");
let db = JSON.parse(localStorage.maya3 || "null") || {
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
let d = db,
  save = () => {
    localStorage.maya3 = JSON.stringify(d);
    document.body.classList.toggle("dark", !!d.dark);
  },
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  money = (n) =>
    "$" +
    (Math.abs(n) / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  sum = (a) => a.reduce((x, y) => x + y, 0),
  total = () => sum(d.accounts.map((a) => a[1])),
  expense = (t) => t[1] < 0 && !["Move", "Buy", "Save", "Repay"].includes(t[2]),
  spent = () => sum(d.tx.filter(expense).map((t) => Math.max(0, -t[1]))),
  net = () => sum(d.tx.map((t) => t[1])),
  icon = (n) => "<svg" + icons[n],
  face = (n) => '<img alt="" src="' + faces[n % 10] + '">',
  tile = (n) => "<i>" + icon(n) + "</i>",
  small = (t) => "<small>" + t + "</small>",
  sec = (t) => "<section>" + t + "</section>",
  box = (t) => "<div class=box>" + t + "</div>",
  big = (n) =>
    "<div class=big>" + money(n).replace(".", "<span>.") + "</span></div>",
  stack = [],
  actions = [],
  timer;
function btn(t, f, c = "", label = "") {
  return (
    '<button type=button class="' +
    c +
    '" ' +
    (label ? 'aria-label="' + label + '"' : "") +
    ' data-i="' +
    (actions.push(f) - 1) +
    '">' +
    t +
    "</button>"
  );
}
const round = (n, f, l = n) => btn(icon(n), f, "round", l),
  cta = (t, f) => btn(t, f, "primary"),
  row = (n, t, s, f, end = icon("chevron-right")) =>
    btn(
      (n.startsWith("<") ? n : n ? tile(n) : "") +
        "<div class=grow>" +
        t +
        (s ? small(s) : "") +
        "</div>" +
        end,
      f,
      "row",
    ),
  title = (t, f, l = "See all") =>
    "<div class=title>" + t + (f ? btn(l, f) : "") + "</div>",
  line = (t) => "<div class=line>" + t + "</div>",
  field = (id, label, v = "", type = "text") =>
    "<label>" +
    label +
    '<input id="' +
    id +
    '" type="' +
    type +
    '" maxlength=55 value="' +
    esc(v) +
    '" ' +
    (type === "number" ? 'min=".01" step=".01"' : "") +
    "></label>",
  val = (id) => $("#" + id).value.trim(),
  cents = (id) => Math.round(Number(val(id)) * 100),
  valid = (n) => Number.isSafeInteger(n) && n > 0 && n <= 999999999;
document.onclick = (e) => {
  let b = e.target.closest("button");
  if (b && b.dataset.i !== undefined) actions[b.dataset.i]();
  else if (e.target === modal) close();
};
const close = () => (modal.innerHTML = ""),
  toast = (t) => {
    foot.textContent = t;
    clearTimeout(timer);
    timer = setTimeout(() => (foot.textContent = ""), 2600);
  },
  sheet = (t, h) =>
    (modal.innerHTML =
      "<div>" + line("<h2>" + t + "</h2>" + round("x", close)) + h + "</div>");
function show(f, tab) {
  close();
  if (tab !== undefined) {
    stack.length = 0;
    current = tab;
  }
  stack.push(f);
  draw();
}
function back() {
  if (modal.innerHTML) return close();
  if (stack.length > 1) stack.pop();
  draw();
}
document.onkeydown = (e) => {
  if (e.key === "Escape") back();
  if ($("#amt") && !modal.innerHTML && !e.metaKey && !e.ctrlKey) {
    let k = e.key === "Backspace" ? "⌫" : e.key;
    if (/^[0-9.⌫]$/.test(k)) {
      e.preventDefault();
      [...m.querySelectorAll(".keys button")]
        .find((b) => b.textContent === k)
        ?.click();
    }
  }
};
let current = 0;
function draw() {
  close();
  if (!preview) save();
  actions.length = 0;
  m.scrollTop = 0;
  m.innerHTML = "<div class=enter>" + stack.at(-1)() + "</div>";
  nav.hidden = false;
  nav.style.display = stack.length > 1 ? "none" : "flex";
  nav.innerHTML = ["Home", "Cards", "Activity", "Profile"]
    .map((t, i) =>
      btn(
        icon(["house", "credit-card", "align-left", "user"][i]) + t,
        () => show([home, cards, activity, profile][i], i),
        i === current ? "active" : "",
      ),
    )
    .join("");
}
const head = (t, r = "") =>
    (stack.length > 1 ? line(round("chevron-left", back, "Back") + r) : "") +
    "<h1>" +
    t +
    "</h1>",
  go = (f) => () => show(f),
  homeGo = () => show(home, 0);
function txrow(t) {
  let [name, n, k, time] = t,
    j = d.people.indexOf(name);
  return row(
    j >= 0
      ? face(j + 1)
      : name === "Uber"
        ? "car"
        : name === "Blue Bottle Coffee"
          ? "coffee"
          : n < 0
            ? "arrow-up-right"
            : "arrow-down-left",
    esc(name),
    esc(k + " · " + time),
    go(() => detail(t)),
    '<span class="' +
      (n > 0 ? "green" : "") +
      '">' +
      (n > 0 ? "+" : n < 0 ? "−" : "") +
      money(n || t[4]) +
      "</span>",
  );
}
function home() {
  let h = new Date().getHours(),
    n = net();
  return (
    "<header>" +
    btn(
      face(0) +
        "<div>" +
        small(
          "Good " + (h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"),
        ) +
        esc(d.name) +
        "</div>",
      () => show(profile, 3),
      "grow line".replace("line", "row"),
    ) +
    round("scan", scan, "Scan QR") +
    round("search", go(activity)) +
    round("bell", go(alerts)) +
    "</header>" +
    btn(
      "<div class=muted>Total balance</div>" +
        big(total()) +
        small(
          "<span class=green>●</span> " +
            (n >= 0 ? "+" : "−") +
            money(n) +
            " this month",
        ),
      go(wallet),
      "balance",
    ) +
    actionsBar([
      ["arrow-up-right", "Send", () => people("Send")],
      ["arrow-down-left", "Request", () => people("Request")],
      ["plus", "Add money", deposit],
      ["layout-grid", "More", go(more)],
    ]) +
    sec(
      row(
        "chart-no-axes-column",
        small("Spent this month") +
          money(spent()) +
          " · " +
          Math.round(Math.abs(1 - spent() / 323250) * 100) +
          "% " +
          (spent() > 323250 ? "more" : "less") +
          " than last month",
        "",
        go(insights),
      ),
    ) +
    title("Send again", () => people("Send")) +
    "<div class=people>" +
    d.people
      .slice(0, 5)
      .map((p, i) =>
        btn(face(i + 1) + esc(p.split(" ")[0]), () => amount("Send", p)),
      )
      .join("") +
    "</div>" +
    title("Recent activity", () => show(activity, 2)) +
    sec(d.tx.slice(0, 3).map(txrow).join(""))
  );
}
function actionsBar(a) {
  return (
    "<div class=actions>" +
    a.map(([i, t, f]) => btn(tile(i) + t, f)).join("") +
    "</div>"
  );
}
function activity() {
  let filter = 0;
  function update() {
    let list = d.tx.filter(
      (t) =>
        (!filter ||
          (filter === 1 ? t[1] > 0 : filter === 2 ? t[1] < 0 : !t[1])) &&
        t
          .slice(0, 4)
          .join(" ")
          .toLowerCase()
          .includes(val("query").toLowerCase()),
    );
    $("#results").innerHTML = sec(
      list.map(txrow).join("") || box("No matching activity"),
    );
    document
      .querySelectorAll("main .chip")
      .forEach((b, i) => b.classList.toggle("on", filter === i));
  }
  if (!preview)
    queueMicrotask(() => {
      $("#query").oninput = update;
      update();
    });
  return (
    head("Activity") +
    '<input id=query placeholder="Search people, categories or merchants">' +
    line(
      ["All", "Money in", "Money out", "Pending"]
        .map((t, i) =>
          btn(
            t,
            () => {
              filter = i;
              update();
            },
            "chip",
          ),
        )
        .join(""),
    ) +
    "<div id=results></div>" +
    btn(
      "Download statement",
      () => download("Statement", d.tx.map(receipt).join("\n\n")),
      "secondary",
    )
  );
}
function receipt(t) {
  return [
    "Maya · Demo only",
    t[0],
    t[2],
    (t[1] < 0 ? "-" : "") + money(t[1] || t[4]),
    t[3],
    t[5],
    t[6],
  ]
    .filter(Boolean)
    .join("\n");
}
function download(name, text) {
  let a = document.createElement("a");
  a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
  a.download = name + ".txt";
  a.click();
}
function detail(t) {
  return (
    head("Transaction details") +
    "<div class=center><h2>" +
    esc(t[0]) +
    "</h2>" +
    big(t[1] || t[4]) +
    "</div>" +
    box(esc(receipt(t)).replaceAll("\n", "<br>")) +
    (t[1] === 0
      ? cta("Simulate payment received", () => {
          t[1] = t[4];
          t[2] = "Received";
          d.accounts[0][1] += t[1];
          save();
          show(activity, 2);
        }) +
        btn(
          "Cancel request",
          () => {
            d.tx.splice(d.tx.indexOf(t), 1);
            homeGo();
          },
          "secondary",
        )
      : "") +
    cta("Save receipt", () => download("Receipt", receipt(t))) +
    btn("Copy receipt", () => copy(receipt(t)), "secondary") +
    (d.people.includes(t[0])
      ? btn("Send money", () => amount("Send", t[0]), "secondary")
      : "")
  );
}
async function copy(t) {
  try {
    await navigator.clipboard.writeText(t);
    toast("Copied");
  } catch {
    sheet("Copy text", "<textarea readonly>" + esc(t) + "</textarea>");
  }
}
function people(mode) {
  show(() => {
    if (!preview)
      queueMicrotask(
        () =>
          ($("#find").oninput = () =>
            document
              .querySelectorAll("#people button")
              .forEach(
                (b) =>
                  (b.style.display = b.textContent
                    .toLowerCase()
                    .includes(val("find").toLowerCase())
                    ? "flex"
                    : "none"),
              )),
      );
    return (
      head(mode + " money") +
      '<input id=find placeholder="Search by name">' +
      title("Recent") +
      "<div class=people>" +
      d.people
        .slice(0, 5)
        .map((n, i) =>
          btn(face(i + 1) + esc(n.split(" ")[0]), () => amount(mode, n)),
        )
        .join("") +
      "</div>" +
      title("Contacts") +
      row("plus", "New contact", "", () =>
        sheet(
          "New contact",
          field("person", "Display name") +
            cta("Continue", () => {
              let n = val("person");
              if (!n) return toast("Enter a name");
              if (!d.people.includes(n)) d.people.push(n);
              save();
              amount(mode, n);
            }),
        ),
      ) +
      "<section id=people>" +
      d.people
        .map((p, i) =>
          row(
            face(i + 1),
            esc(p),
            "@" + esc(p.toLowerCase().replaceAll(" ", "")),
            () => amount(mode, p),
          ),
        )
        .join("") +
      "</section>"
    );
  });
}
function deposit() {
  amount("Add money", "Demo deposit");
}
function selectAccount(fn, exclude = -1) {
  sheet(
    "Choose account",
    d.accounts
      .map(([n, v], i) =>
        i === exclude
          ? ""
          : row("wallet", esc(n), money(v), () => {
              close();
              fn(i);
            }),
      )
      .join(""),
  );
}
function amount(mode, name, opts = {}) {
  let raw = opts.raw || "",
    fresh = !!opts.raw,
    idx = opts.idx || 0,
    note = "",
    request = mode === "Request",
    add = mode === "Add money" || opts.credit;
  function number() {
    return Math.round(Number(raw) * 100);
  }
  function page() {
    return (
      (mode === "Send" || request
        ? line(round("chevron-left", back, "Back") + mode + "<span></span>") +
          row(
            face(Math.max(0, d.people.indexOf(name) + 1)),
            esc(name),
            "Maya contact",
            () => people(mode),
            "Change",
          )
        : head(mode) + "<div class=center>" + esc(name) + "</div>") +
      "<div class=center>" +
      "<div class=big id=amt>$" +
      (raw || "0") +
      "</div>" +
      btn(
        note ? esc(note) : "+ Add a note",
        () =>
          sheet(
            "Note",
            field("note", "Message", note) +
              cta("Save", () => {
                note = val("note");
                draw();
              }),
          ),
        "chip",
      ) +
      "</div>" +
      (!request
        ? sec(
            row(
              "wallet",
              esc(d.accounts[idx][0]),
              money(d.accounts[idx][1]) + " available",
              () =>
                selectAccount((i) => {
                  idx = i;
                  draw();
                }, opts.to),
            ),
          )
        : "") +
      "<div class=keys>" +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, ".", 0, "⌫"]
        .map((k) =>
          btn(k, () => {
            if (fresh && k !== "⌫") raw = "";
            fresh = false;
            let s = k === "⌫" ? raw.slice(0, -1) : raw + k;
            if (/^\d{0,7}(\.\d{0,2})?$/.test(s)) {
              raw = s === "." ? "0." : s.replace(/^0(?=\d)/, "");
              $("#amt").textContent = "$" + (raw || "0");
            }
          }),
        )
        .join("") +
      "</div>" +
      cta("Review", () => {
        let v = number();
        if (!valid(v)) return toast("Enter an amount");
        review(mode, name, v, idx, note, opts);
      })
    );
  }
  show(page);
}
function review(mode, name, v, idx, note = "", o = {}) {
  let a = d.accounts[idx],
    req = mode === "Request",
    credit = mode === "Add money" || o.credit;
  if (mode === "Send" && v > (d.verified ? 1000000 : 250000))
    return toast("Above send limit · See Profile");
  if (!credit && !req && a[1] < v) return toast("Insufficient funds");
  sheet(
    "Review " + mode.toLowerCase(),
    big(v) +
      box(
        esc(name) +
          "<p>" +
          esc(note) +
          "</p>" +
          esc(a[0]) +
          small("Demo only · No fee"),
      ) +
      cta("Confirm " + mode.toLowerCase(), () => {
        if (o.check && !o.check(v)) return;
        let delta = req ? 0 : credit ? v : -v;
        a[1] += delta;
        if (o.to != null) d.accounts[o.to][1] += v;
        if (o.done) o.done(v);
        let t = [
          name,
          delta,
          req ? "Requested" : mode,
          new Date().toLocaleString(),
          v,
          note,
          a[0],
        ];
        if (o.to != null)
          d.tx.unshift([
            a[0],
            v,
            "Moved in",
            t[3],
            v,
            note,
            d.accounts[o.to][0],
          ]);
        d.tx.unshift(t);
        save();
        close();
        stack.length = 1;
        show(
          () =>
            '<div class=center style="padding-top:20%"><i class="green pop">' +
            icon("check") +
            "</i><h1>" +
            (req ? "Request sent" : "Completed") +
            "</h1>" +
            big(v) +
            esc(name) +
            "<p>Demo transaction</p></div>" +
            cta("Done", homeGo) +
            btn(
              "View receipt",
              go(() => detail(t)),
              "secondary",
            ),
        );
      }),
  );
}
function more() {
  return (
    head("More") +
    sec(
      [
        ["wallet", "Wallet", go(wallet)],
        ["landmark", "Linked banks", go(banks)],
        ["arrow-left-right", "Move money", move],
        ["globe", "Convert currency", go(convert)],
        ["qr-code", "My QR code", myQR],
        ["scan", "Scan a code", scan],
        ["users", "Groups & pools", go(groups)],
        ["receipt-text", "Bills & recurring", go(bills)],
        ["piggy-bank", "Savings", go(savings)],
        ["chart-pie", "Insights & budgets", go(insights)],
        ["trending-up", "Investing", go(invest)],
        ["banknote", "Borrow & repay", go(credit)],
        ["calendar-days", "Scheduled payments", go(schedule)],
        ["gift", "Rewards", go(rewards)],
        ["settings", "Settings", go(profile)],
      ]
        .map(([i, t, f]) => row(i, t, "", f))
        .join(""),
    )
  );
}
function wallet() {
  return (
    head("Wallet") +
    "<p>Your money across every account.</p>" +
    box(
      small("Total") +
        big(total()) +
        line(
          [
            ["+ Add money", deposit],
            ["⇄ Move", move],
            ["◎ Convert", go(convert)],
          ]
            .map(([n, f]) => btn(n, f, "chip"))
            .join(""),
        ),
    ) +
    title("Accounts", go(banks), "Manage") +
    accounts() +
    title("Savings goals", newGoal, "New goal") +
    goals()
  );
}
function accounts() {
  return sec(
    d.accounts
      .map(([n, v], i) =>
        row(
          i ? "landmark" : "wallet",
          esc(n),
          i ? "Demo checking or savings" : "Available now",
          () =>
            sheet(
              esc(n),
              big(v) +
                cta("Move money", () => chooseDest(i)) +
                btn(
                  "Deposit",
                  () => amount("Add money", "Demo deposit", { idx: i }),
                  "secondary",
                ) +
                (i && v === 0
                  ? btn(
                      "Unlink account",
                      () => {
                        d.accounts.splice(i, 1);
                        draw();
                      },
                      "secondary",
                    )
                  : ""),
            ),
          money(v),
        ),
      )
      .join(""),
  );
}
function move() {
  selectAccount(chooseDest);
}
function chooseDest(i) {
  if (d.accounts.length < 2) return toast("Link another account first");
  selectAccount((j) => amount("Move", d.accounts[j][0], { idx: i, to: j }), i);
}
function banks() {
  return (
    head("Linked banks") +
    accounts() +
    cta("Link demo bank", () =>
      sheet(
        "Link a bank",
        ["Citi", "Chase", "Wells Fargo", "Capital One"]
          .map((n) =>
            row("landmark", n, "Demo account", () => {
              d.accounts.push([n + " • " + (1000 + d.accounts.length), 0]);
              draw();
              toast("Bank linked");
            }),
          )
          .join(""),
      ),
    ) +
    small("Move the entire balance out of a linked account to unlink it.")
  );
}
function convert() {
  let rates = { EUR: 0.92, GBP: 0.78, JPY: 149, INR: 84, CAD: 1.38 };
  if (!preview)
    queueMicrotask(() => {
      let update = () => {
        $("#converted").textContent =
          ((+val("usd") || 0) * rates[val("currency")]).toFixed(2) +
          " " +
          val("currency");
      };
      $("#currency").onchange = $("#usd").oninput = update;
      update();
    });
  return (
    head("Currency converter") +
    field("usd", "USD", 100, "number") +
    "<select id=currency>" +
    Object.keys(rates)
      .map((k) => "<option>" + k + "</option>")
      .join("") +
    "</select><h2 id=converted></h2>" +
    small("Illustrative rates · Calculator only")
  );
}
function addPair(t, label, fn) {
  sheet(
    t,
    field("name", "Name") +
      field("value", label, "", "number") +
      cta("Save", () => {
        let n = val("name"),
          v = cents("value");
        if (!n || !valid(v)) return toast("Enter a name and positive amount");
        fn(n, v);
        draw();
      }),
  );
}
function newGoal() {
  addPair("New goal", "Target amount", (n, v) => d.goals.push([n, 0, v]));
}
function savings() {
  return (
    head("Savings") +
    big(sum(d.goals.map((g) => g[1]))) +
    goals() +
    cta("New goal", newGoal)
  );
}
function goals() {
  return sec(
    d.goals
      .map((g) =>
        row(
          "piggy-bank",
          esc(g[0]),
          money(g[1]) +
            " of " +
            money(g[2]) +
            '<progress value="' +
            g[1] +
            '" max="' +
            g[2] +
            '"></progress>',
          () =>
            sheet(
              esc(g[0]),
              big(g[1]) +
                cta("Save money", () =>
                  amount("Save", g[0], { done: (v) => (g[1] += v) }),
                ) +
                (g[1]
                  ? btn(
                      "Withdraw",
                      () =>
                        amount("Withdraw", g[0], {
                          credit: true,
                          check: (v) =>
                            v <= g[1] || toast("Above saved balance"),
                          done: (v) => (g[1] -= v),
                        }),
                      "secondary",
                    )
                  : btn(
                      "Delete goal",
                      () => {
                        d.goals.splice(d.goals.indexOf(g), 1);
                        draw();
                      },
                      "secondary",
                    )),
            ),
          Math.floor((100 * g[1]) / g[2]) + "%",
        ),
      )
      .join(""),
  );
}
function insights() {
  let cats = {};
  for (let t of d.tx) if (expense(t)) cats[t[2]] = (cats[t[2]] || 0) - t[1];
  return (
    head("Insights") +
    "<p>Monthly overview</p>" +
    box(
      small("Spent this month") +
        big(spent()) +
        small("Cumulative spend · Sample trend") +
        chart() +
        '<progress value="' +
        spent() +
        '" max="' +
        d.budget +
        '"></progress>' +
        small(
          money(d.budget - spent()) +
            (spent() > d.budget ? " over budget" : " left"),
        ) +
        btn(
          "Edit budget",
          () =>
            sheet(
              "Monthly budget",
              field("cap", "Limit", d.budget / 100, "number") +
                cta("Save", () => {
                  if (!valid(cents("cap")))
                    return toast("Enter a positive limit");
                  d.budget = cents("cap");
                  draw();
                }),
            ),
          "chip",
        ),
    ) +
    title("By category") +
    sec(
      Object.entries(cats)
        .sort((a, b) => b[1] - a[1])
        .map(([c, v]) =>
          row(
            "chart-pie",
            c,
            '<progress max="' + spent() + '" value="' + v + '"></progress>',
            go(
              () =>
                head(c) +
                sec(
                  d.tx
                    .filter((t) => t[2] === c)
                    .map(txrow)
                    .join(""),
                ),
            ),
            money(v),
          ),
        )
        .join(""),
    )
  );
}
function toggle(o, k, t) {
  return row(
    "",
    t,
    "",
    () => {
      o[k] = !o[k];
      draw();
    },
    '<span class="' +
      (o[k] ? "green" : "muted") +
      '">' +
      (o[k] ? "● On" : "○ Off") +
      "</span>",
  );
}
let ci = 0;
function cards() {
  let c = d.cards[ci];
  return (
    line(
      round("chevron-left", homeGo, "Home screen") +
        round("settings", go(profile)),
    ) +
    head("Cards") +
    '<div class=card style="filter:grayscale(' +
    (c.frozen ? 1 : 0) +
    ')">' +
    line("maya <span>◖◗</span>") +
    "<div>•••• &nbsp; •••• &nbsp; •••• &nbsp; " +
    c.num +
    "</div>" +
    line(
      esc(d.name) + "<span>" + (c.frozen ? "Frozen" : "Virtual") + "</span>",
    ) +
    "</div>" +
    line(
      '<div class=line style="overflow:auto">' +
        d.cards
          .map((x, i) =>
            btn(
              x.num,
              () => {
                ci = i;
                draw();
              },
              "chip " + (i === ci ? "on" : ""),
            ),
          )
          .join("") +
        "</div>" +
        round(
          "plus",
          () =>
            sheet(
              "New virtual card",
              box("Demo card · No fee") +
                cta("Create card", () => {
                  ci = d.cards.length;
                  d.cards.push({ num: String(4821 + ci), online: true });
                  draw();
                }),
            ),
          "New card",
        ),
    ) +
    actionsBar([
      [
        "eye",
        "Details",
        () =>
          sheet(
            "Card details",
            box("DEMO •••• " + c.num + "<p>" + esc(d.name) + "</p>12/30") +
              cta("Copy last four", () => copy(c.num)),
          ),
      ],
      [
        "snowflake",
        c.frozen ? "Unfreeze" : "Freeze",
        () => {
          c.frozen = !c.frozen;
          draw();
        },
      ],
      [
        "sliders-horizontal",
        "Controls",
        go(
          () =>
            head("Card controls") +
            sec(
              toggle(c, "frozen", "Freeze card") +
                toggle(c, "online", "Online payments") +
                toggle(c, "tap", "Tap to pay"),
            ) +
            field(
              "limit",
              "Per-payment limit ($)",
              (c.limit || 50000) / 100,
              "number",
            ) +
            cta("Save limit", () => {
              if (!valid(cents("limit"))) return toast("Enter a limit");
              c.limit = cents("limit");
              back();
            }),
        ),
      ],
    ]) +
    sec(
      ["Online", "Tap"]
        .map((n, i) =>
          row(
            i ? "smartphone" : "shopping-bag",
            n + " payment",
            "Simulate purchase",
            () => {
              if (c.frozen || !(i ? c.tap : c.online))
                return toast("Check card controls");
              amount("Card " + c.num, "Maya Store", {
                check: (v) =>
                  v <= (c.limit || 50000) || toast("Exceeds card limit"),
              });
            },
          ),
        )
        .join(""),
    ) +
    title("Card activity") +
    sec(
      d.tx
        .filter((t) => t[2] === "Card " + c.num)
        .map(txrow)
        .join("") || box("No purchases yet"),
    )
  );
}
function groups() {
  return (
    head("Groups & pools") +
    sec(
      d.groups
        .map((g) =>
          row(
            "users",
            esc(g.name),
            g.people.length + " members including you",
            go(() => group(g)),
          ),
        )
        .join(""),
    ) +
    cta("Create group", () =>
      sheet(
        "New group",
        field("group", "Group name") +
          d.people
            .map(
              (p, i) =>
                '<label><input style="width:auto" type=checkbox value="' +
                i +
                '"> ' +
                esc(p) +
                "</label>",
            )
            .join("") +
          cta("Create", () => {
            let people = [...modal.querySelectorAll(":checked")].map(
              (b) => d.people[b.value],
            );
            if (!people.length || !val("group"))
              return toast("Add a name and members");
            d.groups.push({
              name: val("group"),
              people: ["You", ...people],
              expenses: [],
            });
            draw();
          }),
      ),
    )
  );
}
function group(g) {
  let total = sum(g.expenses.map((e) => e[1]));
  return (
    head(esc(g.name)) +
    box(
      "Total expenses" +
        big(total) +
        small("Split equally among " + g.people.length + " people"),
    ) +
    cta("Add expense", () =>
      addPair("Paid by you", "Amount", (n, v) => g.expenses.push([n, v])),
    ) +
    title("Settle up") +
    sec(
      g.people
        .slice(1)
        .map((p, i) => {
          let v = Math.floor(total / g.people.length) - (g["paid" + i] || 0);
          return row("user", esc(p), v ? money(v) + " owed" : "Settled", () => {
            if (!v) return toast("Settled");
            sheet(
              "Record settlement",
              esc(p) +
                big(v) +
                cta("Mark paid", () => {
                  g["paid" + i] = (g["paid" + i] || 0) + v;
                  draw();
                }),
            );
          });
        })
        .join(""),
    ) +
    g.expenses
      .map((e) => box(line(esc(e[0]) + "<span>" + money(e[1]) + "</span>")))
      .join("")
  );
}
function bills() {
  return (
    head("Bills & recurring") +
    sec(
      d.bills
        .map((b) =>
          row(
            "receipt-text",
            esc(b[0]),
            b[2] ? "Next due " + b[2] : b[3] ? "Monthly" : "Due now",
            () =>
              sheet(
                esc(b[0]),
                big(b[1]) +
                  cta("Pay bill", () =>
                    review("Bill", b[0], b[1], 0, "", {
                      done: () => {
                        if (b[3]) {
                          let date = new Date(b[2] || Date.now());
                          date.setMonth(date.getMonth() + 1);
                          b[2] = date.toLocaleDateString("en-US");
                        } else d.bills.splice(d.bills.indexOf(b), 1);
                      },
                    }),
                  ) +
                  btn(
                    b[3] ? "Stop repeating" : "Repeat monthly",
                    () => {
                      b[3] = !b[3];
                      draw();
                    },
                    "secondary",
                  ) +
                  btn(
                    "Remove",
                    () => {
                      d.bills.splice(d.bills.indexOf(b), 1);
                      draw();
                    },
                    "secondary",
                  ),
              ),
            money(b[1]),
          ),
        )
        .join(""),
    ) +
    cta("Add bill", () =>
      addPair("Add bill", "Amount", (n, v) => d.bills.push([n, v])),
    ) +
    small("Monthly reminders advance when you pay. No automatic charges.")
  );
}
function invest() {
  let prices = { Apple: 20120, Nvidia: 13900, Microsoft: 41020, Tesla: 26510 };
  return (
    head("Investing") +
    box(
      "Portfolio value" +
        big(sum(Object.values(d.hold))) +
        small("Simulated trades · Fixed sample prices") +
        chart(true) +
        small("Market trend · Illustration"),
    ) +
    title("Discover stocks") +
    sec(
      Object.entries(prices)
        .map(([k, p]) =>
          row(
            "trending-up",
            k,
            money(p) + " per share",
            () =>
              sheet(
                k,
                big(d.hold[k] || 0) +
                  small(((d.hold[k] || 0) / p).toFixed(5) + " shares") +
                  cta("Buy", () =>
                    amount("Buy", k, {
                      done: (v) => (d.hold[k] = (d.hold[k] || 0) + v),
                    }),
                  ) +
                  (d.hold[k]
                    ? btn(
                        "Sell",
                        () =>
                          amount("Sell", k, {
                            credit: true,
                            check: (v) =>
                              v <= d.hold[k] || toast("Above holding"),
                            done: (v) => (d.hold[k] -= v),
                          }),
                        "secondary",
                      )
                    : ""),
              ),
            money(d.hold[k] || 0),
          ),
        )
        .join(""),
    )
  );
}
function rewards() {
  let v =
    Math.floor(
      sum(d.tx.filter((t) => t[2].startsWith("Card ")).map((t) => -t[1])) / 100,
    ) - (d.claimed || 0);
  return (
    head("Rewards") +
    big(v) +
    small("1% back on demo card purchases") +
    cta("Redeem", () => {
      if (!v) return toast("No rewards yet");
      review("Rewards", "Cashback", v, 0, "", {
        credit: true,
        done: () => (d.claimed = (d.claimed || 0) + v),
      });
    })
  );
}
function profile() {
  return (
    head("Profile") +
    "<div class=center>" +
    face(0) +
    "<h2>" +
    esc(d.name) +
    "</h2></div>" +
    sec(
      row("user", "Personal info", "", () =>
        sheet(
          "Personal info",
          field("username", "Display name", d.name) +
            cta("Save", () => {
              if (!val("username")) return toast("Enter a name");
              d.name = val("username");
              draw();
            }),
        ),
      ) +
        row("qr-code", "My QR code", "", myQR) +
        row("wallet", "Wallet", "", go(wallet)) +
        row("layout-grid", "All services", "", go(more)),
    ) +
    sec(
      toggle(d, "dark", "Dark mode") +
        toggle(d, "mute", "Mute activity alerts") +
        row(
          "shield",
          "Identity & limits",
          d.verified ? "Verified demo" : "Unverified demo",
          go(identity),
        ) +
        row("smartphone", "Welcome tour", "", () => tour(0)) +
        row("circle-help", "About Maya", "Local demo", () =>
          sheet(
            "Maya",
            "All accounts, payments, cards and investments are simulated. Data stays in this browser. Use fictional details only. Tap the balance to open Wallet.",
          ),
        ),
    ) +
    btn(
      "Reset demo",
      () =>
        sheet(
          "Clear saved demo data?",
          cta("Reset permanently", () => {
            localStorage.removeItem("maya3");
            location.reload();
          }),
        ),
      "secondary",
    )
  );
}
function alerts() {
  return (
    head("Notifications") +
    (d.mute
      ? box("Activity alerts muted") + toggle(d, "mute", "Mute activity alerts")
      : sec(d.tx.slice(0, 10).map(txrow).join("")))
  );
}
async function myQR() {
  let img = await QR.toDataURL("maya:" + d.name);
  sheet(
    "My QR code",
    '<div class=center><img style="width:220px;height:220px" src="' +
      img +
      '">' +
      esc(d.name) +
      "</div>" +
      cta("Save QR code", () => {
        let a = document.createElement("a");
        a.href = img;
        a.download = "maya.png";
        a.click();
      }),
  );
}
function scan() {
  sheet(
    "Scan a code",
    '<p>Choose a Maya QR image or take a photo.</p><input id=file type=file accept="image/*">' +
      btn("My QR code", myQR, "secondary"),
  );
  $("#file").onchange = async (e) => {
    try {
      let im = await createImageBitmap(e.target.files[0]),
        c = document.createElement("canvas"),
        r = Math.min(1, 1200 / Math.max(im.width, im.height));
      c.width = im.width * r;
      c.height = im.height * r;
      let ctx = c.getContext("2d");
      ctx.drawImage(im, 0, 0, c.width, c.height);
      let q = decode(
        ctx.getImageData(0, 0, c.width, c.height).data,
        c.width,
        c.height,
      );
      if (!q?.data.startsWith("maya:")) throw Error();
      amount("Send", q.data.slice(5, 60));
    } catch {
      toast("Could not read a Maya code");
    }
  };
}
let preview = false;
function schedule() {
  d.scheduled ??= [];
  return (
    head("Scheduled payments") +
    small("Review and confirm each payment manually.") +
    sec(
      d.scheduled
        .map((s, i) =>
          row(
            "calendar-days",
            esc(s.name),
            esc(s.date),
            () =>
              sheet(
                esc(s.name),
                big(s.v) +
                  cta("Pay now", () =>
                    review("Send", s.name, s.v, 0, "", {
                      done: () => d.scheduled.splice(i, 1),
                    }),
                  ) +
                  btn(
                    "Cancel schedule",
                    () => {
                      d.scheduled.splice(i, 1);
                      draw();
                    },
                    "secondary",
                  ),
              ),
            money(s.v),
          ),
        )
        .join(""),
    ) +
    cta("Schedule payment", () =>
      sheet(
        "Schedule payment",
        "<select id=who>" +
          d.people.map((p) => "<option>" + esc(p) + "</option>").join("") +
          "</select>" +
          field("value", "Amount", "", "number") +
          field("date", "Date", "", "date") +
          cta("Schedule", () => {
            let v = cents("value");
            if (
              !valid(v) ||
              !val("date") ||
              new Date(val("date") + "T23:59:59") < new Date()
            )
              return toast("Check the amount and date");
            d.scheduled.push({ name: val("who"), v, date: val("date") });
            d.scheduled.sort((a, b) => a.date.localeCompare(b.date));
            draw();
          }),
      ),
    )
  );
}
function credit() {
  let debt = d.debt || 0;
  return (
    head("Borrow & repay") +
    box(
      "Outstanding" +
        big(debt) +
        small(money(50000 - debt) + " available · Simulated credit"),
    ) +
    cta("Borrow", () =>
      amount("Borrow", "Demo credit", {
        credit: true,
        check: (v) => v + debt <= 50000 || toast("Above available credit"),
        done: (v) => (d.debt = debt + v),
      }),
    ) +
    (debt
      ? btn(
          "Repay",
          () =>
            amount("Repay", "Demo credit", {
              check: (v) => v <= debt || toast("Above balance due"),
              done: (v) => (d.debt = debt - v),
            }),
          "secondary",
        )
      : "") +
    small("Practice only. No credit application, fees or interest.")
  );
}
function identity() {
  return (
    head("Identity & limits") +
    box(
      "Send limit per payment" +
        big(d.verified ? 1000000 : 250000) +
        small(d.verified ? "Demo verified" : "Unverified demo"),
    ) +
    cta(d.verified ? "Reset verification" : "Simulate verification", () => {
      d.verified = !d.verified;
      draw();
    }) +
    small("Demo only. No documents or personal information required.")
  );
}
function tour(i) {
  show(() => introPage(i));
}
