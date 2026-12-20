import { useLayoutEffect, useRef } from "react";

// Start the stagger when the row enters the viewport, not at page load.
export function useReveal() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || motion.matches || !window.IntersectionObserver) return;

    const reveal = () => {
      observer.disconnect();
      node.removeAttribute("data-waiting");
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) reveal();
    });
    node.setAttribute("data-waiting", "");
    observer.observe(node);
    node.addEventListener("focusin", reveal);
    motion.addEventListener("change", reveal);
    return () => {
      reveal();
      node.removeEventListener("focusin", reveal);
      motion.removeEventListener("change", reveal);
    };
  }, []);
  return ref;
}
