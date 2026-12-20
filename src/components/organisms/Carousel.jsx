import { useLayoutEffect, useRef } from "react";
import { reel } from "@/lib/catalog";
import { Phone } from "@/components/templates/Phone";

// Interpolate horizontal offset, depth and yaw along the nine-phone fan.
const mixTrack = (track, a) => {
  const i = Math.min(4, Math.floor(a));
  return track[i] + (track[i + 1] - track[i]) * (a - i);
};

export function Carousel({ paused, onOpen }) {
  const ref = useRef(null),
    position = useRef(1.4);
  useLayoutEffect(() => {
    const stage = ref.current,
      panels = [...stage.children];
    let width,
      spacing,
      drag = null,
      last = 0,
      pos = position.current,
      animation,
      visible = true;
    function layout() {
      width = Math.min(220, Math.max(137, stage.clientWidth * 0.27));
      spacing = width * 0.76;
      stage.style.setProperty("--w", width + "px");
      stage.style.perspective = (width / 220) * 1800 + "px";
      paint();
    }
    function openPage(k) {
      onOpen(k, reel);
    }
    const sizes = new ResizeObserver(layout),
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
    sizes.observe(stage);
    observer.observe(stage);
    let glide = 0;
    function paint() {
      const unit = width / 220;
      panels.forEach((panel, i) => {
        const x = ((((i - pos + 13.5) % 9) + 9) % 9) - 4.5,
          a = Math.abs(x),
          side = Math.sign(x);
        const dx = side * mixTrack([0, 235, 420, 575, 700, 800], a);
        const depth = mixTrack([60, -90, -230, -360, -470, -560], a);
        const turn = -side * mixTrack([0, 30, 44, 52, 58, 62], a);
        panel.style.transform =
          "translate3d(" +
          dx * unit +
          "px,0," +
          depth * unit +
          "px) rotateY(" +
          turn +
          "deg) scale(" +
          unit / 2 +
          ")";
        panel.style.zIndex = 100 - Math.round(10 * a);
        panel.style.opacity = Math.min(1, (4.5 - a) * 2);
      });
    }
    function spin(t) {
      const dt = Math.min(64, Math.max(0, t - last));
      last = t;
      if (
        visible &&
        !drag &&
        !document.hidden &&
        scrollY < stage.offsetTop + stage.offsetHeight
      ) {
        const momentum = glide * (1 - Math.exp(-dt / 280));
        glide -= momentum;
        if (!paused || Math.abs(momentum) > 0.000001) {
          pos = (pos + momentum + (paused ? 0 : dt * 0.00016) + 9) % 9;
          paint();
        }
      }
      animation = requestAnimationFrame(spin);
    }
    stage.onpointerdown = (e) => {
      if (e.button !== 0 || drag) return;
      stage.setPointerCapture(e.pointerId);
      drag = {
        x: e.clientX,
        last: e.clientX,
        at: e.timeStamp,
        p: pos,
        v: 0,
        id: e.pointerId,
        k: reel[panels.indexOf(e.target.closest(".panel"))],
      };
      glide = 0;
    };
    stage.onpointermove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dt = Math.max(5, e.timeStamp - drag.at);
      drag.v = 0.65 * drag.v + (0.35 * (drag.last - e.clientX)) / dt;
      drag.last = e.clientX;
      drag.at = e.timeStamp;
      pos = drag.p + (drag.x - e.clientX) / spacing;
      paint();
    };
    stage.onpointerup = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const { x, v, k, at } = drag;
      drag = null;
      if (Math.abs(x - e.clientX) < 5) {
        if (k) openPage(k, reel);
        return;
      }
      glide =
        Math.max(-3, Math.min(3, (v * 235) / spacing)) *
        Math.exp(-(e.timeStamp - at) / 90);
    };
    stage.onpointercancel = () => {
      drag = null;
    };

    stage.onkeydown = (e) => {
      if (e.key === "Enter") openPage(reel[(Math.round(pos) + 9) % 9]);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        glide += e.key === "ArrowRight" ? 1 : -1;
      }
    };
    layout();
    spin(performance.now());
    return () => {
      position.current = pos;
      cancelAnimationFrame(animation);
      sizes.disconnect();
      observer.disconnect();
      stage.onpointerdown =
        stage.onpointermove =
        stage.onpointerup =
        stage.onpointercancel =
        stage.onkeydown =
          null;
    };
  }, [paused, onOpen]);
  return (
    <div
      id="stage"
      ref={ref}
      tabIndex={0}
      aria-label="Drag or use arrow keys to rotate. Press Enter to open."
    >
      {reel.map((k) => (
        <div className="panel" key={k} role="button" aria-label={k}>
          <Phone name={k} />
        </div>
      ))}
    </div>
  );
}
