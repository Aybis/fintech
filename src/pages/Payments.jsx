import { useEffect, useRef, useState } from "react";
import { Wallet, Plus, Check, TrendingUp } from "lucide-react";
import { useWallet, useNav } from "@/hooks/useWallet";
import { money, valid, cents, post, receipt, download } from "@/lib/wallet";
import { Action, Face, Field, Big } from "@/components/atoms/Elements";
import {
  Row,
  Head,
  Title,
  People,
  Transaction,
} from "@/components/molecules/WalletUI";
export function Contacts() {
  const { data: d, edit } = useWallet(),
    { go, name, form } = useNav(),
    kind = name === "Request" ? "Request" : "Send";
  const [query, search] = useState("");
  const pick = (who) => go("Amount", { kind, who });
  return (
    <>
      <Head>{kind} money</Head>
      <Field
        placeholder="Search by name"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <Title>Recent</Title>
      <People kind={kind} />
      <Title>Contacts</Title>
      <Row
        icon={Plus}
        label="New contact"
        onClick={() =>
          form("New contact", ["Display name"], ([n]) => {
            if (!d.people.includes(n)) edit((w) => w.people.push(n));
            pick(n);
          })
        }
      />
      <section>
        {d.people.map(
          (p, i) =>
            p.toLowerCase().includes(query.toLowerCase()) && (
              <Row
                key={i}
                face={i + 1}
                label={p}
                hint={"@" + p.toLowerCase().replaceAll(" ", "")}
                onClick={() => pick(p)}
              />
            ),
        )}
      </section>
    </>
  );
}
const examples = {
  Send: { kind: "Send", who: "Rachel Moore", v: 12000 },
  "Request amount": { kind: "Request", who: "Mike Chen", v: 8000 },
  "Add money": { kind: "Add money", who: "Demo deposit" },
  "Buy Apple": { kind: "Buy", who: "Apple", v: 23679 },
};
export function Amount() {
  const { data: d } = useWallet(),
    { name, params, go, sheet, form, toast, preview, busy } = useNav();
  const p = examples[name] || params,
    { kind, who } = p;
  const [raw, type] = useState(p.v ? (p.v / 100).toFixed(2) : ""),
    [fresh, setFresh] = useState(!!p.v),
    [from, select] = useState(p.from || 0),
    [note, setNote] = useState(p.note || "");
  const account = d.accounts[from];
  const key = (k) => {
    let s = k === "⌫" ? raw.slice(0, -1) : (fresh ? "" : raw) + k;
    if (/^\d{0,7}(\.\d{0,2})?$/.test(s)) {
      setFresh(false);
      type(s === "." ? "0." : s.replace(/^0(?=\d)/, ""));
    }
  };
  useEffect(() => {
    if (preview || busy) return;
    const listener = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9.]$/.test(e.key) || e.key === "Backspace") {
        e.preventDefault();
        key(e.key === "Backspace" ? "⌫" : e.key);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  });
  const request = kind === "Request";
  return (
    <>
      <Head>{kind}</Head>
      {kind === "Send" || request ? (
        <Row
          label={who}
          face={Math.max(0, d.people.indexOf(who) + 1)}
          hint="Maya contact"
          end="Change"
          onClick={() => go(request ? "Request" : "Recipient")}
        />
      ) : (
        <div className="center">{who}</div>
      )}
      <div className="center">
        <div className="big" aria-live="polite">
          ${raw || "0"}
        </div>
        <button
          className="chip"
          onClick={() =>
            form("Note", [["Message", "text", note]], ([n]) => setNote(n))
          }
        >
          {note || "+ Add a note"}
        </button>
      </div>
      {!request && (
        <section>
          <Row
            icon={Wallet}
            label={account[0]}
            hint={money(account[1]) + " available"}
            onClick={() =>
              sheet(
                "Choose account",
                d.accounts.map(
                  ([n, v], i) =>
                    i !== p.to && (
                      <Row
                        key={i}
                        label={n}
                        hint={money(v)}
                        onClick={() => {
                          select(i);
                          sheet(null);
                        }}
                      />
                    ),
                ),
              )
            }
          />
        </section>
      )}
      <div className="keys">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, ".", 0, "⌫"].map((k) => (
          <button key={k} onClick={() => key(k)}>
            {k}
          </button>
        ))}
      </div>
      <Action
        onClick={() =>
          valid(cents(raw))
            ? go("Review payment", { ...p, from, v: cents(raw), note })
            : toast("Enter an amount")
        }
      >
        Review
      </Action>
    </>
  );
}
export function Review() {
  const { params, go, toast } = useNav(),
    { data: d, set } = useWallet();
  const p = params.kind ? params : examples.Send;
  function confirm() {
    try {
      set(post(d, p));
      go("Completed");
    } catch (err) {
      toast(err.message);
    }
  }
  return (
    <>
      <Head />
      <div className="box">
        <h3>{p.who}</h3>
        <Big value={p.v} />
        <p>
          {p.kind} · {d.accounts[p.from || 0][0]}
        </p>
        {p.note && <p>{p.note}</p>}
        <small>Demo only · No fee</small>
      </div>
      <Action onClick={confirm}>Confirm {p.kind.toLowerCase()}</Action>
      <Action secondary onClick={() => go("Amount", p)}>
        Edit amount
      </Action>
    </>
  );
}
export function Activity() {
  const { data: d } = useWallet(),
    { params } = useNav(),
    [query, search] = useState(params.query || ""),
    [filter, choose] = useState(0),
    results = useRef(null);
  function selectFilter(i) {
    if (filter === i) return;
    choose(i);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      results.current.animate?.([{ opacity: 0.7 }, { opacity: 1 }], {
        duration: 150,
        easing: "ease-out",
      });
  }
  const list = d.tx.filter(
    (t) =>
      [true, t[1] > 0, t[1] < 0, !t[1]][filter] &&
      t.join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="activity">
      <Head />
      <Field
        placeholder="Search activity"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div
        role="group"
        aria-label="Filter activity"
        className="line activity-filters"
      >
        {["All", "Money in", "Money out", "Pending"].map((label, i) => (
          <button
            className={"chip " + (filter === i ? "on" : "")}
            key={i}
            aria-pressed={filter === i}
            onClick={() => selectFilter(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={results} className="activity-results">
        <section aria-live="polite" aria-atomic="true">
          {list.length ? (
            list.map((t, i) => <Transaction tx={t} key={i} />)
          ) : (
            <p className="box">No matching activity</p>
          )}
        </section>
        <Action
          secondary
          onClick={() => download("Statement", list.map(receipt).join("\n\n"))}
        >
          Download statement
        </Action>
      </div>
    </div>
  );
}
export function Details() {
  const { data: d, edit } = useWallet(),
    { name, params, go, copy } = useNav();
  const i = params.index ?? 0,
    t = d.tx[i];
  if (!t) return <Head />;
  const complete = name === "Completed";
  function resolve(paid) {
    edit((w) => {
      if (paid) {
        const tx = w.tx[i];
        tx[1] = tx[4];
        tx[2] = "Received";
        w.accounts[0][1] += tx[1];
      } else w.tx.splice(i, 1);
    });
    go("Activity");
  }
  return (
    <>
      <Head>
        {complete
          ? t[1]
            ? "Completed"
            : "Request sent"
          : "Transaction details"}
      </Head>
      <div className="center">
        {complete && (
          <i className="green pop">
            <Check />
          </i>
        )}
        <h2>{t[0]}</h2>
        <Big value={t[1] || t[4]} />
      </div>
      <div className="box whitespace-pre-line wrap-anywhere">{receipt(t)}</div>
      {!t[1] && (
        <>
          <Action onClick={() => resolve(true)}>
            Simulate payment received
          </Action>
          <Action secondary onClick={() => resolve(false)}>
            Cancel request
          </Action>
        </>
      )}
      <Action onClick={() => download("Receipt", receipt(t))}>
        Save receipt
      </Action>
      <Action secondary onClick={() => copy(receipt(t))}>
        Copy receipt
      </Action>
      {d.people.includes(t[0]) && (
        <Action
          secondary
          onClick={() => go("Amount", { kind: "Send", who: t[0] })}
        >
          Send money
        </Action>
      )}
      {complete && <Action onClick={() => go("Home")}>Done</Action>}
    </>
  );
}
export function ExampleReceipt() {
  const { name, go, copy } = useNav(),
    stock = name === "Order filled";
  return (
    <div className="resultCard relative">
      <Head>{stock ? "Buy Apple" : "Send money"}</Head>
      <Big value={stock ? 23679 : 12000} />
      <div className="receiptPanel">
        <div className="center">
          {stock ? (
            <i className="stock">
              <TrendingUp />
            </i>
          ) : (
            <Face id={1} />
          )}
          <h2>{stock ? "Order filled" : "Sent to Rachel"}</h2>
          <p>
            {stock
              ? "Sample order · 1 share of Apple"
              : "$120.00 arrived instantly · Example"}
          </p>
        </div>
        <div className="box">
          {(stock
            ? ["Filled at", "Shares", "Fee", "Total"]
            : ["Amount", "Speed", "From", "Fee"]
          ).map((k, i) => (
            <div key={k} className="line">
              {k}
              <p>
                {
                  (stock
                    ? ["$236.79", "1", "Free", "$236.79"]
                    : ["$120.00", "Instant", "Pay balance", "Free"])[i]
                }
              </p>
            </div>
          ))}
        </div>
        <Action
          secondary
          onClick={() =>
            stock
              ? go("Investing")
              : copy("Maya demo · $120.00 sent to Rachel Moore")
          }
        >
          {stock ? "View position" : "Share receipt"}
        </Action>
        <Action secondary className="plain" onClick={() => go("Home")}>
          Done
        </Action>
      </div>
    </div>
  );
}
