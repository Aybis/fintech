import { useId } from "react";
import {
  ChevronRight,
  ChevronLeft,
  House,
  User,
  CreditCard,
  AlignLeft,
  ArrowUpRight,
  ArrowDownLeft,
  Coffee,
  Car,
} from "lucide-react";
import { Face, Round } from "@/components/atoms/Elements";
import { Switch } from "@/components/ui/switch";
import { useNav, useWallet } from "@/hooks/useWallet";
import { money } from "@/lib/wallet";
import { mainTabs } from "@/lib/navigation";
export function NavBar() {
  const { name, go } = useNav();
  return (
    <nav>
      {mainTabs.map((t, i) => {
        const Icon = [House, CreditCard, AlignLeft, User][i];
        return (
          <button
            key={t}
            aria-current={t === name ? "page" : undefined}
            className={t === name ? "active" : ""}
            onClick={() => go(t)}
          >
            <Icon />
            {t}
          </button>
        );
      })}
    </nav>
  );
}
export function Head({ children, extra }) {
  const { back, name } = useNav();
  return (
    <>
      {!mainTabs.includes(name) && (
        <div className="line">
          <Round icon={ChevronLeft} label="Back" onClick={back} />
          {extra}
        </div>
      )}
      <h1>{children || name}</h1>
    </>
  );
}
export function Title({ children, onClick, label = "See all" }) {
  return (
    <div className="title">
      {children}
      {onClick && <button onClick={onClick}>{label}</button>}
    </div>
  );
}
export function Row({
  icon: Icon,
  face,
  label,
  hint,
  end = <ChevronRight />,
  onClick,
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag className="row" onClick={onClick}>
      {face != null ? (
        <Face id={face} />
      ) : (
        Icon && (
          <i>
            <Icon />
          </i>
        )
      )}
      <div className="grow">
        {label}
        {hint && <small>{hint}</small>}
      </div>
      {end}
    </Tag>
  );
}
export function Actions({ items }) {
  return (
    <div className="actions">
      {items.map(([Icon, t, fn]) => (
        <button key={t} onClick={fn}>
          <i>
            <Icon />
          </i>
          {t}
        </button>
      ))}
    </div>
  );
}
export function Toggle({ label, value, onChange }) {
  const id = useId();
  return (
    <label htmlFor={id} className="line m-0 cursor-pointer px-4 py-4">
      {label}
      <Switch
        id={id}
        aria-label={label}
        checked={!!value}
        onCheckedChange={onChange}
      />
    </label>
  );
}
export function People({ kind = "Send" }) {
  const { go } = useNav(),
    { data } = useWallet();
  return (
    <div className="people">
      {data.people.slice(0, 5).map((p, i) => (
        <button key={p} onClick={() => go("Amount", { kind, who: p })}>
          <Face id={i + 1} />
          {p.split(" ")[0]}
        </button>
      ))}
    </div>
  );
}
export function Transaction({ tx }) {
  const { data } = useWallet(),
    { go } = useNav(),
    [who, v, kind, date, amt] = tx,
    j = data.people.indexOf(who);
  return (
    <Row
      icon={
        who === "Uber"
          ? Car
          : who === "Blue Bottle Coffee"
            ? Coffee
            : v < 0
              ? ArrowUpRight
              : ArrowDownLeft
      }
      face={j < 0 ? null : j + 1}
      label={who}
      hint={kind + " · " + date}
      onClick={() => go("Transaction details", { index: data.tx.indexOf(tx) })}
      end={
        <span className={v > 0 ? "green" : ""}>
          {v > 0 ? "+" : v < 0 ? "−" : ""}
          {money(v || amt)}
        </span>
      }
    />
  );
}
