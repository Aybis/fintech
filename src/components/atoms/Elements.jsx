import { money } from "@/lib/wallet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function Mark() {
  return (
    <svg className="tent" viewBox="0 0 36 32" fill="none" aria-hidden>
      <path d="M1 27 14 5 23 2 14 27Z" fill="#ff7839" />
      <path d="M6 28 21 3 17 30Z" fill="#bf411b" />
      <path d="M23 2 35 26 25 25Z" fill="#f78e58" />
      <path d="M23 2 28 27 17 30Z" fill="#ff591a" />
      <path d="M19 30 22 11 24 28Z" fill="#713b27" />
    </svg>
  );
}
export function Logo() {
  return (
    <span className="word">
      ma
      <Mark />
      ya
    </span>
  );
}
export function Face({ id = 0 }) {
  return (
    <img
      alt=""
      draggable={false}
      src={import.meta.env.BASE_URL + "avatar-" + (id % 10) + ".svg"}
    />
  );
}
export function Big({ value }) {
  const [base, cents] = money(value).split(".");
  return (
    <div className="big">
      {base}
      <span>.{cents}</span>
    </div>
  );
}
export function Action({ secondary = false, className = "", ...props }) {
  return (
    <Button
      type="button"
      variant={secondary ? "secondary" : "default"}
      className={
        (secondary ? "secondary " : "primary ") +
        " h-auto w-full rounded-full py-4 text-[15px] " +
        className
      }
      {...props}
    />
  );
}
export function Round({ icon: Icon, label, onClick }) {
  return (
    <button aria-label={label} className="round" onClick={onClick}>
      <Icon />
    </button>
  );
}
export function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <Input
        className="my-2 h-13 w-full rounded-2xl border-0 bg-[var(--tile)] px-4 text-base"
        maxLength={55}
        {...props}
      />
    </label>
  );
}
export function Status() {
  return (
    <div className="status">
      9:41
      <svg viewBox="0 0 94 22" aria-hidden>
        <path
          fill="currentColor"
          d="M1 11h4v7H1zm6-3h4v10H7zm6-3h4v13h-4zm6-3h4v16h-4zM35 7q12-11 24 0l-3 3q-9-8-18 0zm5 5q7-7 14 0l-3 3q-4-4-8 0zm4 4q3-3 6 0l-3 4z"
        />
        <rect x="68" y="4" rx="3" width="24" height="14" fill="#ddd" />
        <rect x="68" y="4" rx="3" width="14" height="14" fill="#68ac77" />
      </svg>
    </div>
  );
}
