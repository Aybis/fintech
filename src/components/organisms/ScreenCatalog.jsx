import { useReveal } from "@/hooks/useReveal";
import { useRef, useState, Fragment, useEffect } from "react";
import {
  Sun,
  Moon,
  ArrowLeftRight,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { Phone } from "@/components/templates/Phone";
import { groupList, names, journeys } from "@/lib/catalog";
function Tile({ name, list, onOpen, more, index }) {
  const open = () => (more ? more() : onOpen(name, list));
  return (
    <div
      data-page={name}
      className="arrive"
      role="button"
      tabIndex={0}
      style={{ "--i": index }}
      onClick={open}
      onKeyDown={(e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className="thumb">
        <Phone name={name} />
        {more && (
          <div className="mist">
            <strong>+{list.length - 5}</strong>more screens
          </div>
        )}
      </div>
      <span>{more ? "See all " + list.length : names[name] || name}</span>
    </div>
  );
}
function Collection({ item, onOpen, expand, close }) {
  const row = useReveal();
  const [name, list] = item,
    { data } = useWallet();
  return (
    <div className={close ? "sheetContent" : "collection"}>
      <div className="line">
        <div>
          <h2>{name}</h2>
          <small>
            {list.length} screens
            {close && (data.dark ? " · Dark mode" : " · Light mode")}
          </small>
        </div>
        {close ? (
          <button
            className="circle"
            aria-label="Close collection"
            onClick={close}
          >
            <X />
          </button>
        ) : (
          <button
            className="circle expand"
            aria-label={"See all " + name}
            onClick={expand}
          >
            See all {list.length}
            <ArrowUpRight />
          </button>
        )}
      </div>
      <div className="screens-grid" ref={row}>
        {list.slice(0, close ? list.length : 6).map((k, i) => (
          <Tile
            key={k}
            index={i}
            name={k}
            list={list}
            onOpen={onOpen}
            more={!close && i === 5 && list.length > 6 ? expand : null}
          />
        ))}
      </div>
    </div>
  );
}
function Flow({ onOpen }) {
  const [index, set] = useState(0),
    { data, edit } = useWallet(),
    [, list, edges] = journeys[index],
    pan = useRef(null),
    moved = useRef(false);
  return (
    <div id="catalog" className="diagram">
      <div className="flowhead">
        <select
          aria-label="Select user flow"
          value={index}
          onChange={(e) => set(+e.target.value)}
        >
          {journeys.map(([k], i) => (
            <option key={k} value={i}>
              J{String(i + 1).padStart(2, "0")} · {k}
            </option>
          ))}
        </select>
        <button
          aria-label="Previous flow"
          onClick={() => set((index + journeys.length - 1) % journeys.length)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Next flow"
          onClick={() => set((index + 1) % journeys.length)}
        >
          <ChevronRight />
        </button>
        <button onClick={() => edit((d) => (d.dark = !d.dark))}>
          {data.dark ? "Light" : "Dark"}
        </button>
      </div>
      <p>{list.length} screens · Drag to explore. Select a screen to try it.</p>
      <div
        key={index}
        className="flowScroll"
        tabIndex={0}
        onPointerDown={(e) => {
          pan.current = [e.clientX, e.currentTarget.scrollLeft];
          moved.current = false;
        }}
        onPointerMove={(e) => {
          if (!pan.current || e.pointerType === "touch") return;
          const dx = pan.current[0] - e.clientX;
          if (Math.abs(dx) > 5) {
            e.currentTarget.setPointerCapture(e.pointerId);
            moved.current = true;
            e.currentTarget.scrollLeft = pan.current[1] + dx;
          }
        }}
        onPointerUp={() => (pan.current = null)}
        onPointerCancel={() => (pan.current = null)}
      >
        <div className="pathway">
          {list.map((k, i) => (
            <Fragment key={i}>
              <Tile
                name={k}
                list={list}
                onOpen={(...a) => {
                  if (!moved.current) onOpen(...a);
                }}
              />
              {edges[i] && (
                <div className="edge">
                  <span>{edges[i]}</span>→
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
export function ScreenCatalog({
  onOpen,
  flow,
  setFlow,
  group,
  setGroup,
  viewer,
}) {
  const { data, edit } = useWallet(),
    mode = flow ? 2 : +!!data.dark;
  useEffect(() => {
    if (CSS.supports("transform", "scale(calc(100cqw / 440px))")) return;
    const sizes = new ResizeObserver((entries) => {
      for (const entry of entries)
        entry.target.style.setProperty("--fit", entry.contentRect.width / 440);
    });
    document
      .querySelectorAll("#screens .thumb")
      .forEach((el) => sizes.observe(el));
    return () => sizes.disconnect();
  }, [flow, group]);
  useEffect(() => {
    if (!group) return;
    document.body.classList.add("browsing");
    const listener = (e) => {
      if (e.key === "Escape" && !viewer) setGroup(null);
    };
    window.addEventListener("keydown", listener);
    return () => {
      window.removeEventListener("keydown", listener);
      document.body.classList.remove("browsing");
    };
  }, [group, viewer, setGroup]);
  return (
    <div id="screens">
      <div id="tabs">
        {[
          [Sun, "Light mode"],
          [Moon, "Dark mode"],
          [ArrowLeftRight, "User flow"],
        ].map(([Icon, t], i) => (
          <button
            key={t}
            className={mode === i ? "selected" : ""}
            aria-pressed={mode === i}
            onClick={() => {
              setFlow(i === 2);
              if (i !== 2) edit((d) => (d.dark = !!i));
            }}
          >
            <Icon />
            {t}
          </button>
        ))}
      </div>
      {flow ? (
        <Flow onOpen={onOpen} />
      ) : (
        <div id="catalog">
          {groupList.map((item) => (
            <Collection
              item={item}
              key={item[0]}
              onOpen={onOpen}
              expand={() => setGroup(item)}
            />
          ))}
        </div>
      )}
      {group && (
        <div
          id="collectionSheet"
          role="dialog"
          aria-label={group[0]}
          onClick={(e) => {
            if (e.target === e.currentTarget) setGroup(null);
          }}
        >
          <Collection
            item={group}
            onOpen={onOpen}
            close={() => setGroup(null)}
          />
        </div>
      )}
    </div>
  );
}
