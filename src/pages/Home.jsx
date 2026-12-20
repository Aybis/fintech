import { WalletList } from "@/components/molecules/WalletList";
import { keyedRows } from "@/lib/listMotion";
import {
  Search,
  Scan,
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  LayoutGrid,
  ChartNoAxesColumn,
} from "lucide-react";
import { useNav, useWallet } from "@/hooks/useWallet";
import { total, money, sum, spent } from "@/lib/wallet";
import { Face, Big, Round } from "@/components/atoms/Elements";
import {
  Title,
  People,
  Actions,
  Transaction,
  Row,
} from "@/components/molecules/WalletUI";
export function Home() {
  const { data: d } = useWallet(),
    { go } = useNav();
  const hour = new Date().getHours(),
    net = sum(d.tx.map((t) => t[1])),
    cost = spent(d);
  return (
    <>
      <header>
        <button className="grow row" onClick={() => go("Profile")}>
          <Face />
          <div>
            <small>
              Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}
            </small>
            {d.name}
          </div>
        </button>
        <Round icon={Scan} label="Scan QR" onClick={() => go("Scan QR")} />
        <Round icon={Search} label="Search" onClick={() => go("Activity")} />
        <Round
          icon={Bell}
          label="Notifications"
          onClick={() => go("Notifications")}
        />
      </header>
      <button className="balance" onClick={() => go("Wallet")}>
        <div className="muted">Total balance</div>
        <Big value={total(d)} />
        <small>
          <span className="green">●</span> {net >= 0 ? "+" : "−"}
          {money(net)} this month
        </small>
      </button>
      <Actions
        items={[
          [ArrowUpRight, "Send", () => go("Recipient")],
          [ArrowDownLeft, "Request", () => go("Request")],
          [Plus, "Add money", () => go("Add money")],
          [LayoutGrid, "More", () => go("Services")],
        ]}
      />
      <section>
        <Row
          icon={ChartNoAxesColumn}
          label={
            <>
              <small>Spent this month</small>
              {money(cost)} · {Math.round(Math.abs(1 - cost / 323250) * 100)}%{" "}
              {cost > 323250 ? "more" : "less"} than last month
            </>
          }
          onClick={() => go("Insights")}
        />
      </section>
      <Title onClick={() => go("Recipient")}>Send again</Title>
      <People />
      <Title onClick={() => go("Activity")}>Recent activity</Title>
      <WalletList>
        {keyedRows(d.tx.slice(0, 3)).map(({ item: t, key }) => (
          <Transaction key={key} tx={t} />
        ))}
      </WalletList>
    </>
  );
}
