import { useLayoutEffect, useRef } from "react";

const slide = (x, opacity = 1) => ({
  transform: `translate3d(${x}%,0,0)`,
  opacity,
});
const rest = slide(0);

function animatePages(entering, leaving, kind) {
  // Keep every transaction readable from the first frame. The incoming
  // page covers the old one, so text from the two lists never overlaps.
  if (kind === "activity") {
    return [
      entering
        .querySelector("main")
        .animate([{ opacity: 0.65 }, { opacity: 1 }], {
          duration: 180,
          easing: "ease-out",
        }),
    ];
  }
  let duration = 340,
    start = slide(100),
    end = slide(-24, 0.58);
  if (kind === "back") {
    duration = 300;
    start = slide(-24, 0.58);
    end = slide(100);
  } else if (kind.startsWith("tab-")) {
    // The tab bar stays anchored while its content changes.
    entering = entering.querySelector("main");
    leaving = leaving.querySelector("main");
    const direction = kind === "tab-right" ? 1 : -1;
    duration = 225;
    start = slide(direction * 9, 0);
    end = slide(direction * -9, 0);
  } else if (kind === "next" || kind === "previous") {
    const direction = kind === "next" ? 1 : -1;
    start = slide(direction * 100);
    end = slide(direction * -100);
  } else if (kind === "complete") {
    start = { transform: "translateY(9%)", opacity: 0 };
    end = { transform: "scale(.95)", opacity: 0 };
  }

  const timing = {
    duration,
    easing: "cubic-bezier(.22,.72,.18,1)",
    fill: "both",
  };
  return [
    leaving.animate([rest, end], timing),
    entering.animate([start, rest], timing),
  ];
}

export function usePageMotion({ transition, serial }, dispatch) {
  const incoming = useRef(null),
    outgoing = useRef(null);
  useLayoutEffect(() => {
    if (!transition) return;
    const finish = () => dispatch({ type: "finish", serial });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !incoming.current?.animate || !outgoing.current) {
      finish();
      return;
    }
    const animations = animatePages(
      incoming.current,
      outgoing.current,
      transition.kind,
    );
    motion.addEventListener("change", finish);
    Promise.all(animations.map((animation) => animation.finished)).then(
      finish,
      // An interrupted transition is cleaned up by the next navigation.
      () => {},
    );
    return () => {
      motion.removeEventListener("change", finish);
      animations.forEach((animation) => animation.cancel());
    };
  }, [transition, serial, dispatch]);
  return { incoming, outgoing };
}
