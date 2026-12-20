import { useReveal } from "@/hooks/useReveal";
import { useState } from "react";
import {
  Moon,
  Sun,
  LayoutGrid,
  Wallet,
  ArrowUpRight,
  CreditCard,
  ChartPie,
  PiggyBank,
  Users,
  Landmark,
} from "lucide-react";
import { Logo, Action, Big, Field } from "@/components/atoms/Elements";
import { Toggle } from "@/components/molecules/WalletUI";
import { Install } from "@/components/molecules/Install";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Carousel } from "@/components/organisms/Carousel";
import { ScreenCatalog } from "@/components/organisms/ScreenCatalog";
import { useWallet } from "@/hooks/useWallet";
import { screens, journeys, groupList } from "@/lib/catalog";
const features = [
  [
    ArrowUpRight,
    "Recipient",
    "Send money",
    "Pick a contact and review a payment.",
  ],
  [
    CreditCard,
    "Cards",
    "Manage cards",
    "Freeze a card or set a purchase limit.",
  ],
  [
    ChartPie,
    "Insights",
    "Track spending",
    "See your monthly spending by category.",
  ],
  [PiggyBank, "Savings", "Set goals", "Save for a trip or a new laptop."],
  [Users, "Groups", "Split expenses", "Share costs with a group of friends."],
  [Landmark, "Wallet", "Move money", "Transfer between demo accounts."],
];
const questions = [
  [
    "How do I explore the screens?",
    "Drag the phones or focus the carousel and use the arrow keys. Select a screen to open it, then use × to return.",
  ],
  [
    "Does Maya use real money?",
    "No. Transactions are simulated. Use fictional information only. Your data stays in this browser.",
  ],
  [
    "How can I reset the demo?",
    "In the wallet, open Profile and select Reset demo.",
  ],
  [
    "Can I use dark mode?",
    "Use the sun or moon to change the page and wallet together. Light mode and Dark mode above the gallery change only the wallet.",
  ],
  [
    "Can I work offline?",
    "Yes. Load the production app online once over HTTPS or localhost. Use the download icon in the header for installation options.",
  ],
];
function Examples({ onOpen }) {
  const [query, search] = useState(""),
    [checked, toggle] = useState([true, false, false]);
  const matches = [
    "Rachel Moore · +$120.00",
    "Blue Bottle Coffee · −$6.50",
    "Uber · −$18.40",
  ].filter((s) => s.toLowerCase().includes(query.toLowerCase()));
  return (
    <div id="system">
      <span>DESIGN SYSTEM</span>
      <h2>Try the components</h2>
      <div className="features">
        <div>
          Buttons<Action onClick={() => onOpen("Recipient")}>Send money</Action>
          <Action secondary onClick={() => onOpen("Request")}>
            Request
          </Action>
        </div>
        <div>
          Selection
          {["Freeze card", "Online payments", "Email receipts"].map(
            (label, i) => (
              <Toggle
                key={label}
                label={label}
                value={checked[i]}
                onChange={(v) =>
                  toggle(checked.map((x, j) => (i === j ? v : x)))
                }
              />
            ),
          )}
        </div>
        <div>
          Transaction search
          <Field
            placeholder="Search activity"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {matches.length
            ? matches.map((t) => <p key={t}>{t}</p>)
            : "No results"}
        </div>
      </div>
      <h2>Design system</h2>
      <p>Faculty Glyphic · Regular 400</p>
      <Big value={2456080} />
      <div className="flex flex-wrap justify-center gap-3">
        {["#151515", "#ff5b15", "#328454", "#eee", "#f8f8f8"].map((color) => (
          <div
            className="size-17 rounded-2xl"
            key={color}
            style={{ background: color }}
          />
        ))}
      </div>
    </div>
  );
}
export function Showcase({ onOpen, viewer }) {
  const stats = useReveal();
  const { data: d, edit } = useWallet();
  const [paused, pause] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [group, setGroup] = useState(null),
    [flow, setFlow] = useState(false);
  return (
    <div id="gallery" inert={!!viewer} aria-hidden={!!viewer}>
      <div id="bar">
        <a id="brand" aria-label="Maya home" href="#gallery">
          <Logo />
        </a>
        <div>
          <a href="#screens" onClick={() => setFlow(false)}>
            Screens
          </a>
          <a href="#screens" onClick={() => setFlow(true)}>
            Flows
          </a>
          <a href="#system">Design system</a>
          <a href="#faq">FAQ</a>
        </div>
        <div>
          <Install />
          <button
            id="theme"
            className="circle"
            aria-label={
              "Switch page to " + (d.pageDark ? "light" : "dark") + " mode"
            }
            onClick={() =>
              edit((w) => {
                w.dark = w.pageDark = !w.pageDark;
              })
            }
          >
            {d.pageDark ? <Sun /> : <Moon />}
          </button>
          <button
            id="pause"
            aria-label={(paused ? "Play" : "Pause") + " carousel"}
            onClick={() => pause(!paused)}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
          <button className="pill" id="launch" onClick={() => onOpen("Home")}>
            Open app
          </button>
        </div>
      </div>
      <div id="intro">
        <span>FINTECH APP TEMPLATE</span>
        <h1>Explore Maya, a digital wallet.</h1>
        <p>
          Try {screens.length} interactive screens in light and dark mode. Send
          a payment, manage cards and track spending with sample money.
        </p>
        <div className="ctas">
          <button className="pill" id="try" onClick={() => onOpen("Home")}>
            <Wallet /> Open wallet demo
          </button>
          <a href="#screens" onClick={() => setFlow(false)}>
            <LayoutGrid /> Browse all screens
          </a>
        </div>
        <small>Local demo · No sign-up · No real transactions</small>
      </div>
      <Carousel onOpen={onOpen} paused={paused || !!viewer || !!group} />
      <div id="stats" ref={stats}>
        {[
          [screens.length * 2, "screens in total"],
          [screens.length, "per mode"],
          [2, "colour modes"],
          [journeys.length, "user flows"],
          [groupList.length, "collections"],
          [features.length, "quick demos"],
        ].map(([n, t], i) => (
          <div className="arrive" style={{ "--i": i }} key={t}>
            <strong>{n}</strong>
            {t}
          </div>
        ))}
      </div>
      <ScreenCatalog {...{ flow, setFlow, group, setGroup, viewer, onOpen }} />
      <div className="showcase-section">
        <span>WHAT’S INSIDE</span>
        <h2>Explore the wallet</h2>
        <div className="features">
          {features.map(([Icon, k, t, p]) => (
            <button key={k} onClick={() => onOpen(k)}>
              <i>
                <Icon />
              </i>
              <h3>{t}</h3>
              <p>{p}</p>
            </button>
          ))}
        </div>
      </div>
      <Examples onOpen={onOpen} />
      <div id="faq">
        <h2>FAQ</h2>
        <Accordion type="single" collapsible>
          {questions.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      <div className="showcase-section">
        <h2>Take Maya for a spin.</h2>
        <button className="pill" onClick={() => onOpen("Home")}>
          Open app ↗
        </button>
        <p>
          <a href="#gallery">Back to top ↑</a>
        </p>
      </div>
    </div>
  );
}
