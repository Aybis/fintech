import { useLayoutEffect, useRef } from "react";
import { useNav } from "@/hooks/useWallet";
import { createListMotion } from "@/lib/listMotion";

export function WalletList({ children, ...props }) {
  const { preview } = useNav();
  const ref = useRef(null),
    motion = useRef(null);
  useLayoutEffect(() => {
    if (preview || !ref.current.animate) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = createListMotion(ref.current, reduced);
    motion.current = controller;
    reduced.addEventListener("change", controller.stop);
    return () => {
      reduced.removeEventListener("change", controller.stop);
      controller.stop();
      motion.current = null;
    };
  }, [preview]);
  useLayoutEffect(() => {
    if (!ref.current.closest("[hidden]")) motion.current?.update();
  });
  return (
    <section ref={ref} className="wallet-list" {...props}>
      {children}
    </section>
  );
}
