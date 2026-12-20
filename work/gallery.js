const gallery = document.createElement("div");
gallery.id = "gallery";
document.title = "Maya · Interactive wallet showcase";
document.body.append(gallery);
const groupList = [
  [
    "Onboarding & sign up",
    [
      "Welcome",
      "Send money",
      "Link accounts",
      "Security",
      "Identity",
      "Profile",
    ],
  ],
  [
    "Home & wallet",
    [
      "Home",
      "Wallet",
      "Add money",
      "Notifications",
      "Insights",
      "Savings",
      "Services",
    ],
  ],
  [
    "Send & request",
    [
      "Recipient",
      "Send",
      "Receipt",
      "Request",
      "Request amount",
      "Scheduled payments",
    ],
  ],
  ["Cards & activity", ["Cards", "Activity", "Bills", "Rewards", "Groups"]],
  [
    "Money management",
    [
      "Investing",
      "Borrow",
      "Linked banks",
      "Savings",
      "Insights",
      "Scheduled payments",
    ],
  ],
];
const pages = {
  Home: homeGo,
  Cards: () => show(cards, 1),
  Profile: () => show(profile, 3),
  Activity: () => show(activity, 2),
  Recipient: () => people("Send"),
  Request: () => people("Request"),
  Send: () => amount("Send", "Rachel Moore", { raw: "120.00" }),
  "Request amount": () => amount("Request", "Mike Chen", { raw: "80.00" }),
  "Add money": deposit,

  "Send money": () => tour(0),
  "Link accounts": () => tour(1),
  Security: () => tour(2),
};
for (let [k, f] of Object.entries({
  Wallet: wallet,
  Notifications: alerts,
  Insights: insights,
  Savings: savings,
  Services: more,
  Identity: identity,
  "Scheduled payments": schedule,
  Bills: bills,
  Rewards: rewards,
  Groups: groups,
  Investing: invest,
  Borrow: credit,
  "Linked banks": banks,
}))
  pages[k] = go(f);
const mark =
  '<svg class=tent viewBox="0 0 36 32" fill="none" aria-hidden="true"><path d="M1 27 14 5 23 2 14 27Z" fill="#ff7839"/><path d="M6 28 21 3 17 30Z" fill="#bf411b"/><path d="M23 2 35 26 25 25Z" fill="#f78e58"/><path d="M23 2 28 27 17 30Z" fill="#ff591a"/><path d="M19 30 22 11 24 28Z" fill="#713b27"/></svg>';
const logo = "<span class=word>ma" + mark + "ya</span>";
function chart(green = false) {
  const path = green
    ? "M0 110 L12 95 20 99 36 82 42 90 52 85 66 89 74 77 88 79 97 57 110 62 120 55 131 69 143 64 156 66 168 59 188 62 205 49 215 53 232 20 239 32 249 29 269 44 278 39 294 45 305 36 334 26 346 29 365 14"
    : "M0 146L20 143 32 131 42 133 50 125 74 120 90 103 104 100 115 92 143 89 149 83 160 79 175 62 195 52 202 42 211 38 230 34 243 22 255 20";
  const ink = green ? "#488560" : "#e16c2c";
  return (
    '<svg class=chart viewBox="0 0 366 155" fill="none" aria-hidden="true">' +
    (green
      ? ""
      : '<path stroke="#aaa" d="M0 145 22 125 40 127 53 115 69 111 90 106 112 98 125 90 140 68 166 48 195 47 209 40 225 39 260 35 285 30 300 20 330 17 350 3"/><path d="M255 0V150" stroke="#aaa" stroke-dasharray="3 4"/>') +
    '<path d="' +
    path +
    '" stroke="' +
    ink +
    '" stroke-width="2.5"/><path d="' +
    path +
    'V155H0Z" fill="' +
    ink +
    '" opacity=".07"/></svg>'
  );
}
function resultCard(stock) {
  const t = stock ? "Order filled" : "Sent to Rachel";
  return (
    "<div class=resultCard>" +
    head(stock ? "Buy Apple" : "Send money") +
    big(stock ? 23679 : 12000) +
    "<div class=receiptPanel><div class=center>" +
    (stock ? "<i class=stock>" + icon("trending-up") + "</i>" : face(1)) +
    "<h2>" +
    t +
    "</h2><p>" +
    (stock
      ? "Sample order · 1 share of Apple"
      : "$120.00 arrived instantly · Example") +
    "</p></div>" +
    box(
      (stock
        ? ["Filled at", "Shares", "Fee", "Total"]
        : ["Amount", "Speed", "From", "Fee"]
      )
        .map((k, i) =>
          line(
            k +
              "<p>" +
              (stock
                ? ["$236.79", "1", "Free", "$236.79"]
                : ["$120.00", "Instant", "Pay balance", "Free"])[i] +
              "</p>",
          ),
        )
        .join(""),
    ) +
    btn(
      stock ? "View position" : "Share receipt",
      stock
        ? go(invest)
        : () => copy("Maya demo · $120.00 sent to Rachel Moore"),
      "secondary",
    ) +
    btn("Done", homeGo, "secondary plain") +
    "</div></div>"
  );
}
function introPage(i) {
  const bankGrid = [
    "Chase",
    "Bank of America",
    "Wells Fargo",
    "Citi",
    "Capital One",
    "U.S. Bank",
  ]
    .map(
      (b, j) =>
        '<div><b style="background:' +
        ["#1266af", "#224594", "#b52319", "#2469a8", "#174176", "#343a80"][j] +
        '">' +
        b.slice(0, 2) +
        "</b>" +
        b +
        "</div>",
    )
    .join("");
  const art = [
    "<div class=pair>" +
      face(0) +
      " · · " +
      icon("lock") +
      " · · " +
      face(1) +
      "</div>" +
      box(
        line(
          icon("check") +
            "<div class=grow>$120 sent to Rachel" +
            small("Arrived instantly · No fee") +
            "</div>",
        ),
      ),
    line("Popular banks" + small("+ More options")) +
      "<div class=bankGrid>" +
      bankGrid +
      "</div>",
    "<div class=miniCard>" +
      line(mark + "<span>❄ Frozen</span>") +
      "•••• 4821</div>" +
      box(
        line("Freeze card <b class=switch></b>") +
          "<br>" +
          line("Face ID for payments <b class=switch></b>"),
      ),
  ];
  return (
    "<div class=onboard>" +
    line(round("chevron-left", back, "Back") + btn("Skip", go(welcomePage))) +
    "<div class=illustration>" +
    art[i] +
    "</div><div class=dots>" +
    "● ● ●"
      .split(" ")
      .map(
        (x, j) =>
          '<span style="opacity:' + (i === j ? 1 : 0.23) + '">' + x + "</span>",
      )
      .join(" ") +
    "</div><h2>" +
    ["Pay friends in seconds", "Link a bank", "Safe by default"][i] +
    "</h2><p>" +
    [
      "Choose a contact, enter an amount and review the payment before sending.",
      "Connect a sample checking or savings account to move money.",
      "Freeze a card or change your payment limits whenever you need to.",
    ][i] +
    "</p>" +
    cta(
      i === 2 ? "Get started" : "Continue",
      i === 2 ? go(welcomePage) : () => tour(i + 1),
    ) +
    "</div>"
  );
}
function welcomePage() {
  return (
    "<div class=onboard>" +
    mark +
    '<div style="text-align:left;margin-top:33%"><h1>Money, made simple.</h1><p>Send, spend and save with Maya. Try it with a sample account.</p><div class=pair>' +
    [1, 2, 3, 4, 5].map(face).join("") +
    "</div></div>" +
    cta("Open wallet", homeGo) +
    btn("Create demo profile", go(setup), "secondary") +
    btn("Explore the tour", () => tour(0), "secondary") +
    small("Demo only · No real payments") +
    "</div>"
  );
}
function setup() {
  return (
    head("Create a profile") +
    "<p>Choose a nickname for this local demo.</p>" +
    field("nickname", "Display name", d.name) +
    cta("Continue", () => {
      if (!val("nickname")) return toast("Enter a name");
      d.name = val("nickname");
      homeGo();
    })
  );
}
Object.assign(pages, {
  Splash: go(() =>
    btn(
      logo + small("Simulated wallet · Tap to start"),
      () => tour(0),
      "splash",
    ),
  ),
  Welcome: go(welcomePage),
  "Sign up": go(setup),
  Receipt: go(() => resultCard(false)),
  "Order filled": go(() => resultCard(true)),
  "Buy Apple": () =>
    amount("Buy", "Apple", {
      raw: "236.79",
      done: (v) => (d.hold.Apple = (d.hold.Apple || 0) + v),
    }),
  "Review payment": go(
    () =>
      head("Review payment") +
      box(
        row(face(1), "Rachel Moore", "@rachelmoore", () => people("Send")) +
          big(12000) +
          line("From<p>Pay balance</p>") +
          line("Fee<p>Free</p>"),
      ) +
      cta("Send $120", () => review("Send", "Rachel Moore", 12000, 0)) +
      btn("Edit amount", pages.Send, "secondary"),
  ),
  "New goal": go(
    () =>
      head("New goal") +
      field("goalName", "Goal name", "Summer trip") +
      field("goalValue", "Target amount", 2500, "number") +
      cta("Create goal", () => {
        if (!val("goalName") || !valid(cents("goalValue")))
          return toast("Enter a goal and amount");
        d.goals.push([val("goalName"), 0, cents("goalValue")]);
        show(savings);
      }),
  ),
  "Transaction details": go(() => detail(d.tx[0])),
  "Bank transfer": go(
    () =>
      head("Move money") +
      box(small("Choose a source account") + big(total())) +
      sec(
        d.accounts
          .map(([n, v], i) =>
            row("landmark", esc(n), money(v), () => chooseDest(i)),
          )
          .join(""),
      ),
  ),
  "Currency converter": go(convert),
});
groupList[0][1] = [
  "Splash",
  "Send money",
  "Link accounts",
  "Security",
  "Welcome",
  "Sign up",
  "Identity",
  "Profile",
];
groupList[1][1].push("Bank transfer", "Currency converter");
groupList[2][1].splice(2, 0, "Review payment");
groupList[3][1].splice(2, 0, "Transaction details");
groupList[4][1] = [
  "Investing",
  "Buy Apple",
  "Order filled",
  "Borrow",
  "Linked banks",
  "Savings",
  "New goal",
];
const reel = [
  "Receipt",
  "Wallet",
  "Send",
  "Home",
  "Insights",
  "Cards",
  "Investing",
  "Order filled",
  "Recipient",
];

gallery.innerHTML = `<div id=bar><a id=brand aria-label="Maya home" href="#gallery">${logo}</a><div><a href="#screens">Screens</a><button id=flows>Flows</button><a href="#system">Design system</a><a href="#faq">FAQ</a></div><div><button id=theme class=circle></button><button id=pause aria-label="Pause carousel">Ⅱ</button><button class=pill id=launch>Open app</button></div></div>
<div id=stage tabindex=0 aria-label="Drag or use arrow keys to rotate. Press Enter to open."></div>
<div id=stats></div><div id=screens><div id=tabs><button>${icon("sun")}Light mode</button><button>${icon("moon")}Dark mode</button><button>${icon("arrow-left-right")}User flow</button></div>
<div id=catalog></div></div><div id=system><h2>Design system</h2><p>Faculty Glyphic · Regular 400</p><div class=big>$24,560<span>.80</span></div><div style="display:flex;gap:12px;flex-wrap:wrap">${["#151515", "#ff5b15", "#328454", "#eee", "#f8f8f8"].map((c) => '<div style="width:70px;height:70px;border-radius:19px;background:' + c + '"></div>').join("")}</div></div>
<div id=faq><h2>FAQ</h2><details><summary>How do I explore the screens?</summary><p>Drag the carousel or use the left and right arrow keys. Select any phone to open it. Use × to return.</p></details><details><summary>Does Maya use real money?</summary><p>No. This is a local demo. Transactions are simulated and stored in this browser.</p></details></div>`;
const exit = document.createElement("button");
exit.id = "exit";
exit.className = "circle";
exit.innerHTML = icon("x");
exit.ariaLabel = "Close app";
document.body.append(exit);
const stage = $("#stage"),
  catalog = $("#catalog"),
  tabs = [...document.querySelectorAll("#tabs button")],
  pause = $("#pause");
let mode = d.dark ? 1 : 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  opened = false,
  frames = {},
  pos = 1.4,
  drag = null,
  width,
  spacing,
  panels = [],
  last = 0;
function route(k) {
  homeGo();
  pages[k]();
}
function snapshots() {
  preview = true;
  for (let k in pages) {
    route(k);
    let content = m.innerHTML;
    if (k === "Activity") content += sec(d.tx.slice(0, 7).map(txrow).join(""));
    frames[k] = (
      '<div class="phone" inert aria-hidden="true"><div class=status>9:41<svg viewBox="0 0 94 22"><path fill="currentColor" d="M1 11h4v7H1zm6-3h4v10H7zm6-3h4v13h-4zm6-3h4v16h-4zM35 7q12-11 24 0l-3 3q-9-8-18 0zm5 5q7-7 14 0l-3 3q-4-4-8 0zm4 4q3-3 6 0l-3 4z"/><rect x="68" y="4" rx="3" width="24" height="14" fill="#ddd"/><rect x="68" y="4" rx="3" width="14" height="14" fill="#68ac77"/></svg></div><div class=surface>' +
      content +
      "</div>" +
      (nav.style.display === "none" && k !== "Wallet"
        ? ""
        : nav.outerHTML.replace("display: none", "display:flex")) +
      "</div>"
    )
      .replace(/ id=("[^"]*"|[^ >]+)/g, "")
      .replace(/ data-i="\d+"/g, "");
  }
  preview = false;
  homeGo();
}
function openPage(k, list = [k]) {
  activeKey = k;
  activeList = list;
  updateViewer();
  opened = true;
  document.body.classList.add("opened");
  exit.focus({ preventScroll: true });
  gallery.inert = true;
  gallery.setAttribute("aria-hidden", "true");

  route(k);
  exit.focus({ preventScroll: true });
}
exit.onclick = () => {
  opened = false;
  gallery.inert = false;
  gallery.removeAttribute("aria-hidden");
  document.body.classList.remove("opened");
  close();
  flowDark = !!d.dark;
  if (mode !== 2) mode = d.dark ? 1 : 0;
  if (collectionOpen)
    overlay.querySelector(".sheetContent small").textContent =
      activeList.length + " screens · " + (d.dark ? "Dark" : "Light") + " mode";
  snapshots();
  const scroll = $(".flowScroll")?.scrollLeft;
  render();
  if (scroll) $(".flowScroll").scrollLeft = scroll;
  if (collectionOpen) {
    const list = overlay.querySelector(".grid");
    list.innerHTML = activeList.map((k, i) => thumb(k, i)).join("");
    sizeThumbs();
  }
};
$("#launch").onclick = () => openPage("Home");
const overlay = document.createElement("div");
overlay.id = "collectionSheet";
gallery.append(overlay);
let collectionOpen = false,
  activeList = reel,
  activeKey = "",
  flowIndex = 0,
  flowDark = !!d.dark;
const journeys = [
  [
    "Send money",
    ["Home", "Recipient", "Send", "Review payment", "Receipt"],
    ["Tap Send", "Rachel Moore", "Review", "Confirm"],
  ],
  [
    "Request money",
    ["Home", "Request", "Request amount", "Activity"],
    ["Tap Request", "Mike Chen", "Confirm"],
  ],
  [
    "Onboarding",
    ["Splash", "Send money", "Link accounts", "Security", "Welcome", "Home"],
    ["Start", "Continue", "Continue", "Get started", "Open wallet"],
  ],
  [
    "Manage accounts",
    ["Home", "Wallet", "Linked banks"],
    ["Total balance", "Manage"],
  ],
  [
    "Save for a goal",
    ["Home", "Services", "Savings", "New goal"],
    ["More", "Savings", "New goal"],
  ],
  [
    "Investing",
    ["Home", "Services", "Investing", "Buy Apple", "Order filled"],
    ["More", "Investing", "Apple", "Buy"],
  ],
  [
    "Pay a bill",
    ["Home", "Services", "Bills", "Activity"],
    ["More", "Bills", "Pay"],
  ],
  [
    "Budget",
    ["Home", "Insights", "Activity"],
    ["Spent this month", "Category"],
  ],
  ["Card purchase", ["Home", "Cards", "Activity"], ["Cards", "Pay"]],
  [
    "Verify identity",
    ["Home", "Profile", "Identity"],
    ["Profile", "Identity & limits"],
  ],
];
function frame(k, night = !!d.dark) {
  return frames[k].replace(
    'class="phone"',
    night ? 'class="phone dark"' : 'class="phone"',
  );
}
const names = {
  "Send money": "Onboarding · Send",
  "Link accounts": "Onboarding · Link",
  Security: "Onboarding · Safe",
  Recipient: "Send · Recipient",
  Send: "Send · Amount",
  Receipt: "Send · Sent",
};
function thumb(k, i, more = 0, night = !!d.dark) {
  return (
    '<div role=button tabindex=0 data-page="' +
    k +
    '" style="--i:' +
    i +
    '" ' +
    (more ? "class=moreTile" : "") +
    "><div class=thumb>" +
    frame(k, night) +
    (more
      ? "<div class=mist><strong>+" + (more - 5) + "</strong>more screens</div>"
      : "") +
    "</div><span>" +
    (more ? "See all " + more : names[k] || k) +
    "</span></div>"
  );
}
function sizeThumbs() {
  for (let grid of document.querySelectorAll(".grid,.pathway")) {
    const el = grid.querySelector(".thumb");
    if (el)
      grid.style.setProperty("--fit", el.getBoundingClientRect().width / 440);
  }
}
function resize() {
  document.body.style.setProperty(
    "--zoom",
    Math.min(1, (innerHeight * 0.79) / 956),
  );
  width = Math.min(220, Math.max(137, innerWidth * 0.27));
  spacing = width * 0.76;
  stage.style.setProperty("--w", width + "px");
  stage.style.perspective = (width / 220) * 1800 + "px";
  sizeThumbs();
  paint();
}
function openGroup(index) {
  const [name, list] = groupList[index];
  collectionOpen = true;
  overlay.innerHTML =
    "<div class=sheetContent role=dialog aria-modal=true><div class=line><div><h2>" +
    name +
    "</h2><small>" +
    list.length +
    " screens · " +
    (mode ? "Dark" : "Light") +
    ' mode</small></div><button class=circle aria-label="Close collection">' +
    icon("x") +
    "</button></div><div class=grid>" +
    list.map((k, i) => thumb(k, i)).join("") +
    "</div></div>";
  document.body.classList.add("browsing");
  overlay.querySelector("button").focus({ preventScroll: true });
  overlay.onclick = (e) => {
    const card = e.target.closest("[data-page]");
    if (card) openPage(card.dataset.page, list);
    else if (e.target === overlay || e.target.closest("button")) dismissGroup();
  };
  sizeThumbs();
}
function dismissGroup() {
  collectionOpen = false;
  overlay.innerHTML = "";
  document.body.classList.remove("browsing");
}
function setWalletTheme(night) {
  d.dark = night;
  flowDark = night;
  save();
  if (mode !== 2) mode = night ? 1 : 0;
  tabs.forEach((t, i) => {
    t.classList.toggle("selected", i === mode);
    t.setAttribute("aria-pressed", i === mode);
  });
  gallery
    .querySelectorAll(".phone")
    .forEach((p) => p.classList.toggle("dark", night));
  const btn = gallery.querySelector(".flowTheme");
  if (btn) btn.textContent = night ? "Light" : "Dark";
}
function syncPage() {
  const dark = !!d.pageDark;
  document.body.classList.toggle("night", dark);
  const toggle = $("#theme");
  toggle.innerHTML = icon(dark ? "sun" : "moon");
  toggle.ariaLabel = toggle.title = dark
    ? "Switch page to light mode"
    : "Switch page to dark mode";
  toggle.setAttribute("aria-pressed", dark);
}
$("#theme").onclick = () => {
  d.pageDark = !d.pageDark;
  syncPage();
  setWalletTheme(d.pageDark);
};
syncPage();
function render() {
  tabs.forEach((t, i) => {
    t.classList.toggle("selected", i === mode);
    t.setAttribute("aria-pressed", i === mode);
  });
  stage.innerHTML = reel
    .map(
      (k) =>
        '<div class=panel role=button aria-label="' +
        k +
        '">' +
        frame(k) +
        "</div>",
    )
    .join("");
  panels = [...stage.children];
  catalog.querySelectorAll("[data-page]").forEach((el) => appear.unobserve(el));
  if (mode === 2) flowView();
  else {
    catalog.className = "";
    catalog.innerHTML = groupList
      .map(
        ([name, list], index) =>
          '<div class=collection data-group="' +
          index +
          '"><div class=line><div><h2>' +
          name +
          "</h2><small>" +
          list.length +
          ' screens</small></div><button class="circle expand" aria-label="See all ' +
          name +
          '">See all ' +
          list.length +
          icon("arrow-up-right") +
          "</button></div><div class=grid>" +
          list
            .slice(0, 6)
            .map((k, i) =>
              thumb(k, i, i === 5 && list.length > 6 ? list.length : 0),
            )
            .join("") +
          "</div></div>",
      )
      .join("");
    catalog.onclick = (e) => {
      const group = e.target.closest("[data-group]");
      if (!group) return;
      const idx = +group.dataset.group;
      if (e.target.closest(".expand,.moreTile")) return openGroup(idx);
      const card = e.target.closest("[data-page]");
      if (card) openPage(card.dataset.page, groupList[idx][1]);
    };
    catalog
      .querySelectorAll(".grid>[data-page]")
      .forEach((el) => appear.observe(el));
  }
  resize();
}
const appear = new IntersectionObserver(
  (records) => {
    for (const r of records)
      if (r.isIntersecting) {
        r.target.classList.add("arrive");
        appear.unobserve(r.target);
      }
  },
  { threshold: 0.035 },
);
function flowView() {
  const [name, list, links] = journeys[flowIndex];
  catalog.className = "diagram";
  catalog.innerHTML =
    '<div class=flowhead><select aria-label="Select user flow">' +
    journeys
      .map(
        ([title], i) =>
          '<option value="' +
          i +
          '" ' +
          (i === flowIndex ? "selected" : "") +
          ">J" +
          String(i + 1).padStart(2, "0") +
          " · " +
          title +
          "</option>",
      )
      .join("") +
    '</select><button aria-label="Previous flow">' +
    icon("chevron-left") +
    '</button><button aria-label="Next flow">' +
    icon("chevron-right") +
    "</button><button class=flowTheme>" +
    (flowDark ? "Light" : "Dark") +
    "</button></div><p>" +
    list.length +
    " screens · Drag to explore. Select a screen to try it.</p><div class=flowScroll tabindex=0><div class=pathway>" +
    list
      .map(
        (k, i) =>
          thumb(k, 0, 0, flowDark) +
          (links[i]
            ? "<div class=edge><span>" + links[i] + "</span>→</div>"
            : ""),
      )
      .join("") +
    "</div></div>";
  const sel = catalog.querySelector("select"),
    sc = catalog.querySelector(".flowScroll");
  sel.onchange = () => {
    flowIndex = +sel.value;
    render();
  };
  let pan = null,
    moved = false;
  sc.onpointerdown = (e) => {
    pan = { x: e.clientX, start: sc.scrollLeft };
    moved = false;
  };
  sc.onpointermove = (e) => {
    if (!pan || e.pointerType === "touch") return;
    if (Math.abs(e.clientX - pan.x) > 5) {
      moved = true;
      sc.setPointerCapture(e.pointerId);
      sc.scrollLeft = pan.start + pan.x - e.clientX;
    }
  };
  sc.onpointerup = sc.onpointercancel = sc.onpointerleave = () => (pan = null);
  catalog.onclick = (e) => {
    const b = e.target.closest("button"),
      c = e.target.closest("[data-page]");
    if (b) {
      if (b.classList.contains("flowTheme")) return setWalletTheme(!d.dark);
      else
        flowIndex =
          (flowIndex +
            (b.ariaLabel === "Next flow" ? 1 : -1) +
            journeys.length) %
          journeys.length;
      render();
    } else if (c && !moved) openPage(c.dataset.page, list);
  };
}
const mixTrack = (track, a) => {
  const i = Math.min(4, Math.floor(a));
  return track[i] + (track[i + 1] - track[i]) * (a - i);
};
let glide = 0;
function paint() {
  const unit = width / 220;
  panels.forEach((panel, i) => {
    const x = ((((i - pos + 13.5) % 9) + 9) % 9) - 4.5,
      a = Math.abs(x),
      side = Math.sign(x);
    const dx = side * mixTrack([0, 235, 420, 575, 700, 800], a);
    const depth = mixTrack([60, -90, -230, -360, -470, -560], a);
    const turn = -side * mixTrack([0, 30, 44, 52, 58, 62], a);
    panel.style.transform =
      "translate3d(" +
      dx * unit +
      "px,0," +
      depth * unit +
      "px) rotateY(" +
      turn +
      "deg) scale(" +
      unit / 2 +
      ")";
    panel.style.zIndex = 100 - Math.round(10 * a);
    panel.style.opacity = Math.min(1, (4.5 - a) * 2);
  });
}
function spin(t) {
  const dt = Math.min(64, Math.max(0, t - last));
  last = t;
  if (
    !opened &&
    !drag &&
    !document.hidden &&
    !collectionOpen &&
    scrollY < stage.offsetTop + stage.offsetHeight
  ) {
    const momentum = glide * (1 - Math.exp(-dt / 280));
    glide -= momentum;
    if (!paused || Math.abs(momentum) > 0.000001) {
      pos = (pos + momentum + (paused ? 0 : dt * 0.00016) + 9) % 9;
      paint();
    }
  }
  requestAnimationFrame(spin);
}
stage.onpointerdown = (e) => {
  if (e.button !== 0 || drag) return;
  stage.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    last: e.clientX,
    at: e.timeStamp,
    p: pos,
    v: 0,
    id: e.pointerId,
    k: reel[panels.indexOf(e.target.closest(".panel"))],
  };
  glide = 0;
};
stage.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dt = Math.max(5, e.timeStamp - drag.at);
  drag.v = 0.65 * drag.v + (0.35 * (drag.last - e.clientX)) / dt;
  drag.last = e.clientX;
  drag.at = e.timeStamp;
  pos = drag.p + (drag.x - e.clientX) / spacing;
  paint();
};
stage.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const { x, v, k, at } = drag;
  drag = null;
  if (Math.abs(x - e.clientX) < 5) {
    if (k) openPage(k, reel);
    return;
  }
  glide =
    Math.max(-3, Math.min(3, (v * 235) / spacing)) *
    Math.exp(-(e.timeStamp - at) / 90);
};
stage.onpointercancel = () => {
  drag = null;
};

function pauseUI() {
  pause.textContent = paused ? "▶" : "Ⅱ";
  pause.ariaLabel = (paused ? "Play" : "Pause") + " carousel";
}
pause.onclick = () => {
  paused = !paused;
  pauseUI();
  glide = 0;
};
const originalKey = document.onkeydown;
document.onkeydown = (e) => {
  if (e.target.matches("input,textarea,select") && e.key !== "Escape") return;
  if (opened) {
    if (!modal.innerHTML && ["ArrowRight", "ArrowLeft"].includes(e.key))
      return stepPage(e.key === "ArrowRight" ? 1 : -1);
    if (e.key === "Escape" && !modal.innerHTML) exit.click();
    else originalKey(e);
    return;
  }
  if (collectionOpen && e.key === "Escape") return dismissGroup();
  if ((e.key === "Enter" || e.key === " ") && e.target.dataset.page) {
    e.preventDefault();
    e.target.click();
    return;
  }
  if (mode === 2 && e.target.closest(".diagram")) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    glide += e.key === "ArrowRight" ? 1 : -1;
  }
  if (e.key === "Enter" && e.target === stage)
    openPage(
      reel[((Math.round(pos) % reel.length) + reel.length) % reel.length],
      reel,
    );
};
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i === 2 || mode === 2) {
        mode = i;
        if (i !== 2) setWalletTheme(!!i);
        render();
      } else setWalletTheme(!!i);
    }),
);
$('#bar a[href="#screens"]').onclick = () => {
  if (mode === 2) tabs[+!!d.dark].click();
};
$("#flows").onclick = () => {
  tabs[2].click();
  $("#screens").scrollIntoView();
};
const viewer = document.createElement("div");
viewer.id = "viewer";
document.body.append(viewer);
function stepPage(amount) {
  const k = activeList[activeList.indexOf(activeKey) + amount];
  if (k) openPage(k, activeList);
}
function updateViewer() {
  const i = activeList.indexOf(activeKey);
  viewer.classList.toggle("single", activeList.length === 1);
  viewer.innerHTML =
    (activeList.length === 1
      ? "<div class=hint>Esc to close</div>"
      : "<div class=hint>← → to browse · Esc to close</div>") +
    (activeList.length > 1
      ? '<button aria-label="Previous screen" class=prev ' +
        (!i ? "disabled" : "") +
        ">" +
        icon("chevron-left") +
        '</button><button aria-label="Next screen" class=next ' +
        (i === activeList.length - 1 ? "disabled" : "") +
        ">" +
        icon("chevron-right") +
        "</button>"
      : "") +
    "<button class=caption>" +
    activeKey +
    "<span>" +
    (i + 1) +
    " / " +
    activeList.length +
    "</span>" +
    icon("x") +
    "</button>";
  viewer.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.classList.contains("caption")) exit.click();
    else stepPage(b.classList.contains("prev") ? -1 : 1);
  };
}
let count = Object.keys(pages).length;
$("#stats").innerHTML = [
  [count * 2, "screens in total"],
  [count, "per mode"],
  [2, "colour modes"],
  [journeys.length, "user flows"],
  [groupList.length, "collections"],
  [Object.keys(icons).length, "icons"],
]
  .map(([n, t]) => "<div><strong>" + n + "</strong>" + t + "</div>")
  .join("");

$("#stats")
  .querySelectorAll("div")
  .forEach((el, i) => {
    el.style.setProperty("--i", i);
    appear.observe(el);
  });
window.addEventListener("resize", resize);
snapshots();
render();
const livePhone = $("article");
livePhone.prepend(gallery.querySelector(".status").cloneNode(true));
pauseUI();
requestAnimationFrame(spin);
stage.insertAdjacentHTML(
  "beforebegin",
  `<div id=intro><span>FINTECH APP TEMPLATE</span><h1>Explore Maya, a digital wallet.</h1><p>Try ${count} interactive screens in light and dark mode. Send a payment, manage cards and track spending with sample money.</p><div class=ctas><button class=pill id=try>${icon("wallet")} Open wallet demo</button><a href="#screens">${icon("layout-grid")} Browse all screens</a></div><small>Local demo · No sign-up · No real transactions</small></div>`,
);
$("#try").onclick = () => openPage("Home");
$("#system").insertAdjacentHTML(
  "beforebegin",
  `<div class=block><span>WHAT’S INSIDE</span><h2>Explore the wallet</h2><div class=features>${[
    [
      "arrow-up-right",
      "Recipient",
      "Send money",
      "Pick a contact and review a payment.",
    ],
    [
      "credit-card",
      "Cards",
      "Manage cards",
      "Freeze a card or set a purchase limit.",
    ],
    [
      "chart-pie",
      "Insights",
      "Track spending",
      "See your monthly spending by category.",
    ],
    ["piggy-bank", "Savings", "Set goals", "Save for a trip or a new laptop."],
    [
      "users",
      "Groups",
      "Split expenses",
      "Share costs with a group of friends.",
    ],
    ["landmark", "Wallet", "Move money", "Transfer between demo accounts."],
  ]
    .map(
      ([i, k, t, p]) =>
        '<button data-feature="' +
        k +
        '">' +
        tile(i) +
        "<h3>" +
        t +
        "</h3><p>" +
        p +
        "</p></button>",
    )
    .join("")}</div></div>`,
);
gallery
  .querySelectorAll("[data-feature]")
  .forEach((b) => (b.onclick = () => openPage(b.dataset.feature)));
$("#system").insertAdjacentHTML(
  "afterbegin",
  `<span>DESIGN SYSTEM</span><h2>Try the components</h2><div class=features><div>Buttons<button class=primary id=sendDemo>Send money</button><button class=secondary id=requestDemo>Request</button></div><div>Selection<label class=line>Freeze card<input type=checkbox checked></label><label class=line>Online payments<input type=checkbox></label><label class=line>Email receipts<input type=checkbox></label></div><div>Transaction search<input id=sampleSearch placeholder="Search activity"><div id=sampleRows></div></div></div>`,
);
$("#sendDemo").onclick = () => openPage("Recipient");
$("#requestDemo").onclick = () => openPage("Request");
$("#sampleSearch").oninput = () => {
  $("#sampleRows").innerHTML =
    ["Rachel Moore · +$120.00", "Blue Bottle Coffee · −$6.50", "Uber · −$18.40"]
      .filter((t) =>
        t.toLowerCase().includes($("#sampleSearch").value.toLowerCase()),
      )
      .map((t) => "<p>" + t + "</p>")
      .join("") || "No results";
};
$("#sampleSearch").oninput();
$("#faq").insertAdjacentHTML(
  "beforeend",
  "<details><summary>How can I reset the demo?</summary><p>Open Profile in the wallet and choose Reset demo.</p></details><details><summary>Can I use dark mode?</summary><p>Use the moon or sun in the header to change the entire page. Choose Light mode or Dark mode above the collection to change just the wallet and its previews. Both settings are saved on this device.</p></details>",
);
gallery.insertAdjacentHTML(
  "beforeend",
  '<div class=block><h2>Take Maya for a spin.</h2><button class=pill id=finalDemo>Open app ↗</button><p><a href="#gallery">Back to top ↑</a></p></div>',
);
$("#finalDemo").onclick = () => openPage("Home");
resize();
