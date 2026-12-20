import { WalletList } from "@/components/molecules/WalletList";
import { keyedRows } from "@/lib/listMotion";
import { useState, useEffect } from "react";
import {
  Wallet,
  Landmark,
  ArrowLeftRight,
  Globe,
  QrCode,
  Scan,
  Users,
  ReceiptText,
  PiggyBank,
  ChartPie,
  TrendingUp,
  Banknote,
  CalendarDays,
  Gift,
  Settings,
  User,
  LayoutGrid,
  Shield,
  Smartphone,
  CircleHelp,
  Check,
  Lock,
} from "lucide-react";
import { useNav, useWallet } from "@/hooks/useWallet";
import { money, sum, newWallet } from "@/lib/wallet";
import {
  Head,
  Row,
  Toggle,
  Transaction,
  Title,
} from "@/components/molecules/WalletUI";
import {
  Action,
  Big,
  Field,
  Logo,
  Mark,
  Face,
} from "@/components/atoms/Elements";
const services = [
  [Wallet, "Wallet"],
  [Landmark, "Linked banks"],
  [ArrowLeftRight, "Bank transfer"],
  [Globe, "Currency converter"],
  [QrCode, "My QR code"],
  [Scan, "Scan QR"],
  [Users, "Groups"],
  [ReceiptText, "Bills"],
  [PiggyBank, "Savings"],
  [ChartPie, "Insights"],
  [TrendingUp, "Investing"],
  [Banknote, "Borrow"],
  [CalendarDays, "Scheduled payments"],
  [Gift, "Rewards"],
  [Settings, "Profile"],
];
export function Services() {
  const { go } = useNav();
  return (
    <>
      <Head>More</Head>
      <WalletList>
        {services.map(([Icon, k]) => (
          <Row key={k} icon={Icon} label={k} onClick={() => go(k)} />
        ))}
      </WalletList>
    </>
  );
}
export function Profile() {
  const { data: d, edit, set } = useWallet(),
    { go, name, form, sheet } = useNav();
  const mute = (
    <Toggle
      label="Mute activity alerts"
      value={d.mute}
      onChange={(v) => edit((w) => (w.mute = v))}
    />
  );
  if (name === "Notifications")
    return (
      <>
        <Head />
        {d.mute ? (
          <>
            <p>Activity alerts muted</p>
            {mute}
          </>
        ) : (
          <WalletList>
            {keyedRows(d.tx.slice(0, 10)).map(({ item: t, key }) => (
              <Transaction tx={t} key={key} />
            ))}
          </WalletList>
        )}
      </>
    );
  if (name === "Identity")
    return (
      <>
        <Head>Identity & limits</Head>
        <div className="box">
          Send limit per payment
          <Big value={d.verified ? 1000000 : 250000} />
          <small>{d.verified ? "Demo verified" : "Unverified demo"}</small>
        </div>
        <Action onClick={() => edit((w) => (w.verified = !w.verified))}>
          {d.verified ? "Reset verification" : "Simulate verification"}
        </Action>
        <small>Demo only. No documents required.</small>
      </>
    );
  return (
    <>
      <Head />
      <div className="center">
        <Face />
        <h2>{d.name}</h2>
      </div>
      <WalletList>
        <Row
          icon={User}
          label="Personal info"
          onClick={() =>
            form("Personal info", [["Display name", "text", d.name]], ([n]) =>
              edit((w) => (w.name = n)),
            )
          }
        />
        {[
          [QrCode, "My QR code"],
          [Wallet, "Wallet"],
          [LayoutGrid, "Services"],
        ].map(([Icon, k]) => (
          <Row key={k} icon={Icon} label={k} onClick={() => go(k)} />
        ))}
      </WalletList>
      <WalletList>
        <Toggle
          label="Dark mode"
          value={d.dark}
          onChange={(v) => edit((w) => (w.dark = v))}
        />
        {mute}
        <Row
          icon={Shield}
          label="Identity & limits"
          hint={d.verified ? "Verified demo" : "Unverified demo"}
          onClick={() => go("Identity")}
        />
        <Row
          icon={Smartphone}
          label="Welcome tour"
          onClick={() => go("Send money")}
        />
        <Row
          icon={CircleHelp}
          label="About Maya"
          hint="Local demo"
          onClick={() =>
            sheet(
              "Maya",
              <p>
                All payments, cards and investments are simulated. Data stays in
                this browser. Use fictional information only.
              </p>,
            )
          }
        />
      </WalletList>
      <Action
        secondary
        onClick={() =>
          sheet(
            "Clear saved demo data?",
            <Action
              onClick={() => {
                set(newWallet());
                go("Home");
              }}
            >
              Reset permanently
            </Action>,
          )
        }
      >
        Reset demo
      </Action>
    </>
  );
}
export function Groups() {
  const { go, form, sheet, params, toast } = useNav(),
    { data: d, edit } = useWallet(),
    index = params.index,
    g = d.groups[index];
  if (!g)
    return (
      <>
        <Head>Groups & pools</Head>
        <WalletList>
          {d.groups.map((group, i) => (
            <Row
              icon={Users}
              key={i}
              label={group.name}
              hint={group.people.length + " members including you"}
              onClick={() => go("Groups", { index: i })}
            />
          ))}
        </WalletList>
        <Action
          onClick={() =>
            sheet(
              "New group",
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget),
                    name = f.get("group").trim(),
                    members = f.getAll("member");
                  if (!members.length || !name)
                    return toast("Add a name and members");
                  edit((w) =>
                    w.groups.push({
                      name,
                      people: ["You", ...members],
                      expenses: [],
                    }),
                  );
                  sheet(null);
                }}
              >
                <Field label="Group name" name="group" />
                {d.people.map((p) => (
                  <label key={p}>
                    <input
                      className="w-auto"
                      name="member"
                      value={p}
                      type="checkbox"
                    />{" "}
                    {p}
                  </label>
                ))}
                <Action type="submit">Create</Action>
              </form>,
            )
          }
        >
          Create group
        </Action>
      </>
    );
  const cost = sum(g.expenses.map((e) => e[1]));
  return (
    <>
      <Head>{g.name}</Head>
      <div className="box">
        Total expenses
        <Big value={cost} />
        <small>Split equally among {g.people.length} people</small>
      </div>
      <Action
        onClick={() =>
          form("Paid by you", ["Name", ["Amount", "number"]], (fields) =>
            edit((w) => w.groups[index].expenses.push(fields)),
          )
        }
      >
        Add expense
      </Action>
      <Title>Settle up</Title>
      <WalletList>
        {g.people.slice(1).map((person, i) => {
          const paid = g["paid" + i] || 0,
            v = Math.floor(cost / g.people.length) - paid;
          return (
            <Row
              key={i}
              icon={User}
              label={person}
              hint={v ? money(v) + " owed" : "Settled"}
              onClick={() =>
                v
                  ? sheet(
                      "Record settlement",
                      <>
                        {person}
                        <Big value={v} />
                        <Action
                          onClick={() => {
                            edit(
                              (w) => (w.groups[index]["paid" + i] = paid + v),
                            );
                            sheet(null);
                          }}
                        >
                          Mark paid
                        </Action>
                      </>,
                    )
                  : toast("Settled")
              }
            />
          );
        })}
      </WalletList>
      {g.expenses.map(([n, v], i) => (
        <div key={i} className="box line">
          {n}
          <span>{money(v)}</span>
        </div>
      ))}
    </>
  );
}
export function Bills() {
  const { go, name, form, sheet } = useNav(),
    { data: d, edit } = useWallet();
  const save = (fn) => {
    edit(fn);
    sheet(null);
  };
  if (name === "Scheduled payments")
    return (
      <>
        <Head />
        <small>Review and confirm payments manually.</small>
        <WalletList>
          {keyedRows(d.scheduled).map(({ item: s, index, key }) => (
            <Row
              key={key}
              icon={CalendarDays}
              label={s.name}
              hint={s.date}
              end={money(s.v)}
              onClick={() =>
                sheet(
                  s.name,
                  <>
                    <Big value={s.v} />
                    <Action
                      onClick={() =>
                        go("Review payment", {
                          who: s.name,
                          kind: "Send",
                          v: s.v,
                          index,
                        })
                      }
                    >
                      Pay now
                    </Action>
                    <Action
                      secondary
                      onClick={() => save((w) => w.scheduled.splice(index, 1))}
                    >
                      Cancel schedule
                    </Action>
                  </>,
                )
              }
            />
          ))}
        </WalletList>
        <Action
          onClick={() =>
            form(
              "Schedule payment",
              [
                ["Recipient", d.people],
                ["Amount", "number"],
                ["Date", "date"],
              ],
              ([name, v, date]) =>
                edit((w) => {
                  w.scheduled.push({ name, v, date });
                  w.scheduled.sort((a, b) => a.date.localeCompare(b.date));
                }),
            )
          }
        >
          Schedule payment
        </Action>
      </>
    );
  return (
    <>
      <Head>Bills & recurring</Head>
      <WalletList>
        {keyedRows(d.bills, ([who, v]) => [who, v]).map(
          ({ item: [who, v, date, repeat], index, key }) => (
            <Row
              key={key}
              icon={ReceiptText}
              label={who}
              hint={date ? "Next due " + date : repeat ? "Monthly" : "Due now"}
              end={money(v)}
              onClick={() =>
                sheet(
                  who,
                  <>
                    <Big value={v} />
                    <Action
                      onClick={() =>
                        go("Review payment", { kind: "Bill", who, v, index })
                      }
                    >
                      Pay bill
                    </Action>
                    <Action
                      secondary
                      onClick={() => save((w) => (w.bills[index][3] = !repeat))}
                    >
                      {repeat ? "Stop repeating" : "Repeat monthly"}
                    </Action>
                    <Action
                      secondary
                      onClick={() => save((w) => w.bills.splice(index, 1))}
                    >
                      Remove
                    </Action>
                  </>,
                )
              }
            />
          ),
        )}
      </WalletList>
      <Action
        onClick={() =>
          form("Add bill", ["Name", ["Amount", "number"]], (fields) =>
            edit((w) => w.bills.push(fields)),
          )
        }
      >
        Add bill
      </Action>
      <small>
        Monthly reminders advance when you pay. No automatic charges.
      </small>
    </>
  );
}
export function Codes() {
  const { name, go, toast } = useNav(),
    { data: d } = useWallet(),
    [image, setImage] = useState("");
  useEffect(() => {
    let active = true;
    if (name === "My QR code")
      import("qrcode")
        .then((q) => q.default.toDataURL("maya:" + d.name))
        .then((url) => {
          if (active) setImage(url);
        })
        .catch(() => toast("QR code unavailable"));
    return () => {
      active = false;
    };
  }, [name, d.name]);
  async function scan(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { default: decode } = await import("jsqr"),
        im = await createImageBitmap(file),
        c = document.createElement("canvas"),
        r = Math.min(1, 1200 / Math.max(im.width, im.height));
      c.width = im.width * r;
      c.height = im.height * r;
      let ctx = c.getContext("2d");
      ctx.drawImage(im, 0, 0, c.width, c.height);
      im.close();
      const q = decode(
        ctx.getImageData(0, 0, c.width, c.height).data,
        c.width,
        c.height,
      );
      if (!q?.data.startsWith("maya:") || !q.data.slice(5).trim())
        throw Error();
      go("Amount", { kind: "Send", who: q.data.slice(5, 60) });
    } catch {
      toast("Could not read a Maya code");
    }
  }
  return (
    <>
      <Head />
      {name === "My QR code" ? (
        image && (
          <div className="text-center">
            <img
              className="mx-auto size-60 rounded-none"
              alt="Maya payment code"
              src={image}
            />
            <h2>{d.name}</h2>
            <a className="primary" href={image} download="maya.png">
              Save QR code
            </a>
          </div>
        )
      ) : (
        <>
          <p>Choose a Maya QR image or take a photo.</p>
          <input type="file" accept="image/*" onChange={scan} />
          <Action secondary onClick={() => go("My QR code")}>
            My QR code
          </Action>
        </>
      )}
    </>
  );
}
export function Onboarding() {
  const { go, back, name, toast } = useNav(),
    { edit } = useWallet();
  const [frozen, setFrozen] = useState(true);
  const [faceId, setFaceId] = useState(true);
  const steps = ["Send money", "Link accounts", "Security", "Welcome"],
    i = steps.indexOf(name);
  if (name === "Splash")
    return (
      <button className="splash" onClick={() => go(steps[0])}>
        <Logo />
        <small>Simulated wallet · Tap to start</small>
      </button>
    );
  if (name === "Sign up")
    return (
      <>
        <Head>Create a profile</Head>
        <p>Choose a nickname for this local demo.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = new FormData(e.currentTarget).get("nickname").trim();
            if (!n) return toast("Enter a name");
            edit((w) => (w.name = n));
            go("Home");
          }}
        >
          <Field label="Display name" name="nickname" defaultValue="Divan" />
          <Action type="submit">Continue</Action>
        </form>
      </>
    );
  if (name === "Welcome")
    return (
      <div className="onboard">
        <Mark />
        <div className="mt-[33%] text-left">
          <h1>Money, made simple.</h1>
          <p>Send, spend and save with a sample account.</p>
          <div className="pair">
            {[1, 2, 3, 4, 5].map((id) => (
              <Face key={id} id={id} />
            ))}
          </div>
        </div>
        <Action onClick={() => go("Home")}>Open wallet</Action>
        <Action secondary onClick={() => go("Sign up")}>
          Create demo profile
        </Action>
        <Action secondary onClick={() => go(steps[0])}>
          Explore the tour
        </Action>
        <small>Demo only · No real payments</small>
      </div>
    );
  return (
    <div className="onboard">
      <div className="line">
        <button className="round" onClick={back}>
          ‹
        </button>
        <button onClick={() => go("Welcome")}>Skip</button>
      </div>
      <div className="illustration">
        {i === 0 ? (
          <>
            <div className="pair">
              <Face /> · · <Lock /> · · <Face id={1} />
            </div>
            <div className="box">
              <Row
                icon={Check}
                label="$120 sent to Rachel"
                hint="Arrived instantly · No fee"
              />
            </div>
          </>
        ) : i === 1 ? (
          <>
            Popular banks
            <div className="bankGrid">
              {[
                "Chase",
                "Bank of America",
                "Wells Fargo",
                "Citi",
                "Capital One",
                "U.S. Bank",
              ].map((b, j) => (
                <div key={j}>
                  <b
                    style={{
                      background: [
                        "#1266af",
                        "#224594",
                        "#b52319",
                        "#2469a8",
                        "#174176",
                        "#343a80",
                      ][j],
                    }}
                  >
                    {b.slice(0, 2)}
                  </b>
                  {b}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="miniCard">
              <div className="line">
                <Mark />
                <span>{frozen ? "❄ Frozen" : "Virtual"}</span>
              </div>
              •••• 4821
            </div>
            <section>
              <Toggle label="Freeze card" value={frozen} onChange={setFrozen} />
              <Toggle
                label="Face ID for payments"
                value={faceId}
                onChange={setFaceId}
              />
            </section>
          </>
        )}
      </div>
      <div className="dots">
        {[0, 1, 2].map((j) => (
          <span key={j} style={{ opacity: i === j ? 1 : 0.23 }}>
            ●{" "}
          </span>
        ))}
      </div>
      <h2>{["Pay friends in seconds", "Link a bank", "Safe by default"][i]}</h2>
      <p>
        {
          [
            "Choose a contact, enter an amount and review your payment.",
            "Connect a sample account to move money.",
            "Freeze a card or adjust your limits.",
          ][i]
        }
      </p>
      <Action onClick={() => go(steps[i + 1])}>
        {i === 2 ? "Get started" : "Continue"}
      </Action>
    </div>
  );
}
