import { WalletList } from "@/components/molecules/WalletList";
import { keyedRows } from "@/lib/listMotion";
import { useState } from "react";
import {
  Landmark,
  Wallet,
  PiggyBank,
  ChartPie,
  TrendingUp,
  Plus,
  Eye,
  Snowflake,
  SlidersHorizontal,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { useWallet, useNav } from "@/hooks/useWallet";
import {
  money,
  sum,
  spent,
  expense,
  total,
  prices,
  rewards,
  cents,
  valid,
} from "@/lib/wallet";
import {
  Head,
  Title,
  Transaction,
  Actions,
  Row,
  Toggle,
} from "@/components/molecules/WalletUI";
import { Action, Big, Round, Field } from "@/components/atoms/Elements";

export function Accounts() {
  const { data: d, edit } = useWallet(),
    { name, go, sheet, toast } = useNav();
  const transfer = name === "Bank transfer",
    banks = name === "Linked banks";
  const update = (fn) => {
    edit(fn);
    sheet(null);
  };
  function destination(from) {
    if (d.accounts.length < 2) return toast("Link another account first");
    sheet(
      "Choose destination",
      d.accounts.map(
        ([n, v], i) =>
          i !== from && (
            <Row
              key={i}
              label={n}
              hint={money(v)}
              onClick={() =>
                go("Amount", { kind: "Move", from, to: i, who: n })
              }
            />
          ),
      ),
    );
  }
  function account(n, v, i) {
    if (transfer) return destination(i);
    sheet(
      n,
      <>
        <Big value={v} />
        <Action onClick={() => destination(i)}>Move money</Action>
        <Action
          secondary
          onClick={() => go("Amount", { kind: "Add money", who: n, from: i })}
        >
          Deposit
        </Action>
        {i > 0 &&
          (v === 0 ? (
            <Action
              secondary
              onClick={() => update((w) => w.accounts.splice(i, 1))}
            >
              Unlink account
            </Action>
          ) : (
            <small>Move the balance out before unlinking.</small>
          ))}
      </>,
    );
  }
  return (
    <>
      <Head />
      {!banks && (
        <>
          <p>
            {transfer
              ? "Choose a source account"
              : "Your money across every account."}
          </p>
          <div className="box">
            <small>Total</small>
            <Big value={total(d)} />
            {!transfer && (
              <div className="line">
                {[
                  ["+ Add money", "Add money"],
                  ["⇄ Move", "Bank transfer"],
                  ["◎ Convert", "Currency converter"],
                ].map(([t, k]) => (
                  <button className="chip" key={k} onClick={() => go(k)}>
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
      {!transfer && !banks && (
        <Title label="Manage" onClick={() => go("Linked banks")}>
          Accounts
        </Title>
      )}
      <WalletList>
        {keyedRows(d.accounts, (a) => a[0]).map(
          ({ item: [n, v], index: i, key }) => (
            <Row
              key={key}
              icon={i ? Landmark : Wallet}
              label={n}
              hint={i ? "Demo account" : "Available now"}
              end={money(v)}
              onClick={() => account(n, v, i)}
            />
          ),
        )}
      </WalletList>
      {banks ? (
        <Action
          onClick={() =>
            sheet(
              "Link a bank",
              ["Citi", "Chase", "Wells Fargo", "Capital One"].map((n) => (
                <Row
                  key={n}
                  icon={Landmark}
                  label={n}
                  hint="Demo account"
                  onClick={() =>
                    update((w) =>
                      w.accounts.push([
                        n + " • " + (1000 + w.accounts.length),
                        0,
                      ]),
                    )
                  }
                />
              )),
            )
          }
        >
          Link demo bank
        </Action>
      ) : (
        !transfer && <Goals />
      )}
    </>
  );
}
function Goals() {
  const { data: d, edit } = useWallet(),
    { go, sheet } = useNav();
  return (
    <>
      <Title label="New goal" onClick={() => go("New goal")}>
        Savings goals
      </Title>
      <WalletList>
        {keyedRows(d.goals, ([n, , target]) => [n, target]).map(
          ({ item: [n, v, target], index, key }) => (
            <Row
              key={key}
              icon={PiggyBank}
              label={n}
              hint={
                <>
                  {money(v)} of {money(target)}
                  <progress value={v} max={target} />
                </>
              }
              end={Math.floor((v * 100) / target) + "%"}
              onClick={() =>
                sheet(
                  n,
                  <>
                    <Big value={v} />
                    <Action
                      onClick={() =>
                        go("Amount", { kind: "Save", who: n, index })
                      }
                    >
                      Save money
                    </Action>
                    {v ? (
                      <Action
                        secondary
                        onClick={() =>
                          go("Amount", { kind: "Withdraw", who: n, index })
                        }
                      >
                        Withdraw
                      </Action>
                    ) : (
                      <Action
                        secondary
                        onClick={() => {
                          edit((w) => w.goals.splice(index, 1));
                          sheet(null);
                        }}
                      >
                        Delete goal
                      </Action>
                    )}
                  </>,
                )
              }
            />
          ),
        )}
      </WalletList>
    </>
  );
}
export function Savings() {
  const { data: d, edit } = useWallet(),
    { name, go, toast } = useNav();
  if (name === "Savings")
    return (
      <>
        <Head />
        <Big value={sum(d.goals.map((g) => g[1]))} />
        <Goals />
        <Action onClick={() => go("New goal")}>New goal</Action>
      </>
    );
  return (
    <>
      <Head />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            n = f.get("goal").trim(),
            v = cents(f.get("target"));
          if (!n || !valid(v)) return toast("Check your goal and amount");
          edit((w) => w.goals.push([n, 0, v]));
          go("Savings");
        }}
      >
        <Field label="Goal name" name="goal" defaultValue="Summer trip" />
        <Field
          label="Target amount"
          name="target"
          type="number"
          step=".01"
          defaultValue={2500}
        />
        <Action type="submit">Create goal</Action>
      </form>
    </>
  );
}
export function Convert() {
  const rates = { EUR: 0.92, GBP: 0.78, JPY: 149, INR: 84, CAD: 1.38 },
    [target, set] = useState("EUR"),
    [usd, type] = useState("100");
  return (
    <>
      <Head />
      <Field
        label="USD"
        type="number"
        value={usd}
        onChange={(e) => type(e.target.value)}
      />
      <select
        aria-label="Currency"
        value={target}
        onChange={(e) => set(e.target.value)}
      >
        {Object.keys(rates).map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <h2>
        {(+usd * rates[target]).toFixed(2)} {target}
      </h2>
      <small>Illustrative rates · Calculator only</small>
    </>
  );
}
function Chart({ market = false }) {
  const path = market
    ? "M0 110 L12 95 20 99 36 82 42 90 52 85 66 89 74 77 88 79 97 57 110 62 120 55 131 69 143 64 156 66 168 59 188 62 205 49 215 53 232 20 239 32 249 29 269 44 278 39 294 45 334 26 346 29 365 14"
    : "M0 146L20 143 32 131 42 133 50 125 74 120 90 103 104 100 115 92 143 89 149 83 160 79 175 62 195 52 202 42 211 38 230 34 243 22 255 20";
  return (
    <svg className="chart" viewBox="0 0 366 155" fill="none" aria-hidden>
      {!market && (
        <path
          stroke="#aaa"
          d="M0 145 22 125 40 127 53 115 69 111 90 106 112 98 125 90 140 68 166 48 195 47 209 40 225 39 260 35 285 30 300 20 330 17 350 3"
        />
      )}
      <path
        d={path}
        stroke={market ? "#488560" : "#e16c2c"}
        strokeWidth="2.5"
      />
      <path d={path + "V155H0Z"} fill="currentColor" opacity=".05" />
    </svg>
  );
}
export function Insights() {
  const { data: d, edit } = useWallet(),
    { form, go } = useNav(),
    cost = spent(d);
  const categories = {};
  d.tx
    .filter(expense)
    .forEach(([, v, k]) => (categories[k] = (categories[k] || 0) - v));
  return (
    <>
      <Head />
      <p>Monthly overview</p>
      <div className="box">
        <small>Spent this month</small>
        <Big value={cost} />
        <small>Cumulative spend · Sample trend</small>
        <Chart />
        <progress max={d.budget} value={cost} />
        <small>
          {money(d.budget - cost)} {cost > d.budget ? "over budget" : "left"}
        </small>
        <button
          className="chip"
          onClick={() =>
            form(
              "Monthly budget",
              [["Limit ($)", "number", d.budget / 100]],
              ([v]) => edit((w) => (w.budget = v)),
            )
          }
        >
          Edit budget
        </button>
      </div>
      <Title>By category</Title>
      <WalletList>
        {Object.entries(categories)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => (
            <Row
              key={k}
              icon={ChartPie}
              label={k}
              hint={<progress max={cost} value={v} />}
              end={money(v)}
              onClick={() => go("Activity", { query: k })}
            />
          ))}
      </WalletList>
    </>
  );
}
export function Investing() {
  const { data: d } = useWallet(),
    { go, sheet } = useNav();
  return (
    <>
      <Head />
      <div className="box">
        Portfolio value
        <Big value={sum(Object.values(d.hold))} />
        <small>Simulated trades · Fixed sample prices</small>
        <Chart market />
        <small>Market trend · Illustration</small>
      </div>
      <Title>Discover stocks</Title>
      <WalletList>
        {Object.entries(prices).map(([who, v]) => (
          <Row
            key={who}
            icon={TrendingUp}
            label={who}
            hint={money(v) + " per share"}
            end={money(d.hold[who] || 0)}
            onClick={() =>
              sheet(
                who,
                <>
                  <Big value={d.hold[who] || 0} />
                  <small>{((d.hold[who] || 0) / v).toFixed(5)} shares</small>
                  <Action onClick={() => go("Amount", { kind: "Buy", who })}>
                    Buy
                  </Action>
                  {d.hold[who] > 0 && (
                    <Action
                      secondary
                      onClick={() => go("Amount", { kind: "Sell", who })}
                    >
                      Sell
                    </Action>
                  )}
                </>,
              )
            }
          />
        ))}
      </WalletList>
    </>
  );
}
export function Credit() {
  const { data: d } = useWallet(),
    { go, name } = useNav(),
    v = rewards(d);
  if (name === "Rewards")
    return (
      <>
        <Head />
        <Big value={v} />
        <small>1% back on demo card purchases</small>
        <Action
          disabled={!v}
          onClick={() =>
            go("Review payment", { v, kind: "Rewards", who: "Cashback" })
          }
        >
          Redeem
        </Action>
      </>
    );
  return (
    <>
      <Head />
      <div className="box">
        Outstanding
        <Big value={d.debt} />
        <small>{money(50000 - d.debt)} available · Simulated credit</small>
      </div>
      <Action
        onClick={() => go("Amount", { kind: "Borrow", who: "Demo credit" })}
      >
        Borrow
      </Action>
      {d.debt > 0 && (
        <Action
          secondary
          onClick={() => go("Amount", { kind: "Repay", who: "Demo credit" })}
        >
          Repay
        </Action>
      )}
      <small>Practice only. No application, fees or interest.</small>
    </>
  );
}
export function Cards() {
  const { data: d, edit } = useWallet(),
    { go, name, sheet, copy, params, toast } = useNav(),
    [index, select] = useState(params.index || 0),
    card = d.cards[index],
    kind = "Card " + card.num,
    log = d.tx.filter((t) => t[2] === kind);
  const change = (key, value) => edit((w) => (w.cards[index][key] = value));
  if (name === "Controls")
    return (
      <>
        <Head>Card controls</Head>
        <WalletList>
          {[
            ["frozen", "Freeze card"],
            ["online", "Online payments"],
            ["tap", "Tap to pay"],
          ].map(([k, t]) => (
            <Toggle
              key={k}
              label={t}
              value={card[k]}
              onChange={(v) => change(k, v)}
            />
          ))}
        </WalletList>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = cents(new FormData(e.currentTarget).get("limit"));
            if (!valid(v)) return toast("Enter a positive amount");
            change("limit", v);
            go("Cards", { index });
          }}
        >
          <Field
            name="limit"
            label="Per-payment limit ($)"
            type="number"
            step=".01"
            defaultValue={(card.limit || 50000) / 100}
          />
          <Action type="submit">Save limit</Action>
        </form>
      </>
    );
  return (
    <>
      <Head />
      <div className="card">
        <div className="line">
          maya <span>◖◗</span>
        </div>
        ••••　••••　••••　{card.num}
        <div className="line">
          {d.name}
          <span>{card.frozen ? "Frozen" : "Virtual"}</span>
        </div>
      </div>
      <div className="line">
        <div className="line overflow-x-auto">
          {d.cards.map((c, i) => (
            <button
              key={i}
              onClick={() => select(i)}
              className={"chip " + (index === i ? "on" : "")}
            >
              {c.num}
            </button>
          ))}
        </div>
        <Round
          icon={Plus}
          label="New card"
          onClick={() =>
            sheet(
              "New virtual card",
              <>
                <p>Demo card · No fee</p>
                <Action
                  onClick={() => {
                    select(d.cards.length);
                    edit((w) =>
                      w.cards.push({
                        num: String(4821 + w.cards.length),
                        online: true,
                      }),
                    );
                    sheet(null);
                  }}
                >
                  Create card
                </Action>
              </>,
            )
          }
        />
      </div>
      <Actions
        items={[
          [
            Eye,
            "Details",
            () =>
              sheet(
                "Card details",
                <>
                  <div className="box">
                    DEMO •••• {card.num}
                    <p>{d.name}</p>12/30
                  </div>
                  <Action onClick={() => copy(card.num)}>Copy last four</Action>
                </>,
              ),
          ],
          [
            Snowflake,
            card.frozen ? "Unfreeze" : "Freeze",
            () => change("frozen", !card.frozen),
          ],
          [SlidersHorizontal, "Controls", () => go("Controls", { index })],
        ]}
      />
      <WalletList>
        {["online", "tap"].map((channel, i) => (
          <Row
            key={i}
            icon={i ? Smartphone : ShoppingBag}
            label={i ? "Tap payment" : "Online payment"}
            hint="Simulate purchase"
            onClick={() =>
              card.frozen || !card[channel]
                ? toast("Check card controls")
                : go("Amount", { kind, who: "Maya Store", index, channel })
            }
          />
        ))}
      </WalletList>
      <Title>Card activity</Title>
      <WalletList>
        {log.length ? (
          keyedRows(log).map(({ item: t, key }) => (
            <Transaction tx={t} key={key} />
          ))
        ) : (
          <div className="box">No purchases yet</div>
        )}
      </WalletList>
    </>
  );
}
