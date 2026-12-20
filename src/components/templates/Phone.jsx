import {
  useReducer,
  useEffect,
  useState,
  useRef,
  useLayoutEffect,
  memo,
} from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Status, Action, Field, Round } from "@/components/atoms/Elements";
import { NavBar } from "@/components/molecules/WalletUI";
import { mainTabs, navigate, startNavigation } from "@/lib/navigation";
import { usePageMotion } from "@/hooks/usePageMotion";
import { Navigation, useWallet } from "@/hooks/useWallet";
import { cents, valid } from "@/lib/wallet";
import { Home } from "@/pages/Home";
import {
  Contacts,
  Amount,
  Review,
  Details,
  Activity,
  ExampleReceipt,
} from "@/pages/Payments";
import {
  Accounts,
  Savings,
  Convert,
  Insights,
  Investing,
  Credit,
  Cards,
} from "@/pages/Accounts";
import {
  Services,
  Groups,
  Bills,
  Codes,
  Onboarding,
  Profile,
} from "@/pages/Services";
export const routes = {
  Home,
  Activity,
  Cards,
  Profile,
  Services,
  Insights,
  Investing,
  Savings,
  Groups,
  Bills,
  Amount,
  Recipient: Contacts,
  Request: Contacts,
  Send: Amount,
  "Request amount": Amount,
  "Add money": Amount,
  "Buy Apple": Amount,
  "Review payment": Review,
  Receipt: ExampleReceipt,
  "Order filled": ExampleReceipt,
  Completed: Details,
  "Transaction details": Details,
  Wallet: Accounts,
  "Bank transfer": Accounts,
  "Linked banks": Accounts,
  "Currency converter": Convert,
  "New goal": Savings,
  Borrow: Credit,
  Rewards: Credit,
  Controls: Cards,
  "Scheduled payments": Bills,
  Notifications: Profile,
  Identity: Profile,
  "My QR code": Codes,
  "Scan QR": Codes,
  Splash: Onboarding,
  Welcome: Onboarding,
  "Sign up": Onboarding,
  "Send money": Onboarding,
  "Link accounts": Onboarding,
  Security: Onboarding,
};
export const Phone = memo(function Phone({ name }) {
  const { data } = useWallet(),
    Screen = routes[name];
  return (
    <div className={"phone" + (data.dark ? " dark" : "")} inert aria-hidden>
      <Navigation.Provider value={{ name, params: {}, preview: true }}>
        <Status />
        <div className="surface">
          <Screen />
        </div>
        {(mainTabs.includes(name) || name === "Wallet") && <NavBar />}
      </Navigation.Provider>
    </div>
  );
});
function Form({ fields, submit, toast }) {
  const inputs = fields.map((f) => (Array.isArray(f) ? f : [f, "text"]));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget),
          args = [];
        for (const [key, type] of inputs) {
          const raw = f.get(key).trim(),
            v = type === "number" ? cents(raw) : raw;
          if (
            !raw ||
            (type === "number" && !valid(v)) ||
            (type === "date" && new Date(raw + "T23:59:59") < new Date())
          )
            return toast("Check " + key.toLowerCase());
          args.push(v);
        }
        submit(args);
      }}
    >
      {inputs.map(([label, type, value]) =>
        Array.isArray(type) ? (
          <label key={label}>
            {label}
            <select name={label}>
              {type.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        ) : (
          <Field
            key={label}
            required
            name={label}
            label={label}
            type={type}
            defaultValue={value}
            step={type === "number" ? ".01" : undefined}
          />
        ),
      )}
      <Action type="submit">Save</Action>
    </form>
  );
}
export function LiveWallet({ viewer, onClose }) {
  const [navigation, dispatch] = useReducer(navigate, viewer, startNavigation);
  const { stack, index, list, transition } = navigation;
  const base = list[index],
    current = stack.at(-1),
    leaving = transition?.from;
  const pages =
    leaving && !stack.includes(leaving) ? [...stack, leaving] : stack;
  const { incoming, outgoing } = usePageMotion(navigation, dispatch);
  const [dialog, setDialog] = useState(null),
    [message, notify] = useState(""),
    timer = useRef(null),
    closeRef = useRef(null);
  function go(name, params = {}) {
    setDialog(null);
    dispatch({ type: "go", name, params });
  }
  const back = () => dispatch({ type: "back" });
  function onStep(delta) {
    if (!list[index + delta]) return;
    setDialog(null);
    notify("");
    dispatch({ type: "step", delta });
  }
  function sheet(title, content) {
    if (title) setDialog({ title, content });
    else if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      setDialog(null);
    else setDialog((open) => open && { ...open, closing: true });
  }
  function toast(t) {
    notify(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 2400);
  }
  function form(t, fields, fn) {
    sheet(
      t,
      <Form
        fields={fields}
        toast={toast}
        submit={(args) => {
          sheet(null);
          fn(args);
        }}
      />,
    );
  }
  async function copy(t) {
    try {
      await navigator.clipboard.writeText(t);
      toast("Copied");
    } catch {
      sheet("Copy text", <textarea readOnly value={t} />);
    }
  }
  useLayoutEffect(() => {
    document.body.classList.add("opened");
    closeRef.current.focus({ preventScroll: true });
    const resize = () =>
      document.body.style.setProperty(
        "--zoom",
        Math.min(1, (innerHeight * 0.79) / 956),
      );
    resize();
    window.addEventListener("resize", resize);
    return () => {
      document.body.classList.remove("opened");
      window.removeEventListener("resize", resize);
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    const listener = (e) => {
      if (e.key === "Escape") {
        dialog ? sheet(null) : onClose();
        return;
      }
      if (dialog || ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName))
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight")
        onStep(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [dialog, onStep, onClose]);
  const actions = { go, back, sheet, form, toast, copy };
  return (
    <Navigation.Provider value={{ ...actions, ...current, busy: !!dialog }}>
      <div
        id="viewer"
        className={list.length === 1 ? "single" : ""}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="hint">
          {list.length > 1 ? "← → to browse · " : ""}Esc to close
        </div>
        {list.length > 1 && (
          <>
            <button
              className="prev"
              aria-label="Previous screen"
              disabled={!index}
              onClick={() => onStep(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="next"
              aria-label="Next screen"
              disabled={index === list.length - 1}
              onClick={() => onStep(1)}
            >
              <ChevronRight />
            </button>
            <button className="caption" onClick={onClose}>
              {base}
              <span>
                {index + 1} / {list.length}
              </span>
              <X />
            </button>
          </>
        )}
      </div>
      <button
        id="exit"
        className="circle"
        ref={closeRef}
        aria-label="Close app"
        onClick={onClose}
      >
        <X />
      </button>
      <article aria-label="Maya wallet" role="dialog" aria-modal="true">
        <Status />
        <div
          className="wallet-deck"
          data-motion={transition?.kind}
          inert={!!dialog}
        >
          {pages.map((page) => {
            const active = page === current,
              exiting = page === leaving;
            const Screen = routes[page.name];
            return (
              <Navigation.Provider
                key={page.id}
                value={{ ...actions, ...page, busy: !active || !!dialog }}
              >
                <div
                  className="wallet-page"
                  ref={active ? incoming : exiting ? outgoing : null}
                  data-view={
                    active ? "current" : exiting ? "leaving" : "stored"
                  }
                  inert={!active}
                  aria-hidden={!active}
                  hidden={!active && !exiting}
                >
                  <main>
                    <Screen />
                  </main>
                  {mainTabs.includes(page.name) && <NavBar />}
                </div>
              </Navigation.Provider>
            );
          })}
        </div>
        {dialog && (
          <aside
            inert={!!dialog.closing}
            data-closing={dialog.closing}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && dialog.closing)
                setDialog(null);
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) sheet(null);
            }}
          >
            <div
              role="dialog"
              aria-label={dialog.title}
              className="wrap-anywhere"
            >
              <div className="line">
                <h2>{dialog.title}</h2>
                <Round
                  icon={X}
                  onClick={() => sheet(null)}
                  label="Close sheet"
                />
              </div>
              {dialog.content}
            </div>
          </aside>
        )}
        {message && <footer role="status">{message}</footer>}
      </article>
    </Navigation.Provider>
  );
}
