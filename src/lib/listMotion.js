// Duplicate records can occur in the demo. Number only identical records so
// filtering or sorting unrelated rows doesn't change their React keys.
export function keyedRows(items, identity = (item) => item) {
  const counts = new Map();
  return items.map((item, index) => {
    const id = JSON.stringify(identity(item));
    const occurrence = counts.get(id) || 0;
    counts.set(id, occurrence + 1);
    return { item, index, key: id + ":" + occurrence };
  });
}

const timing = { duration: 220, easing: "ease-out" };
const atRest = { translate: "0px 0px", opacity: 1 };

// Measure within the list so scrolling and the phone's zoom or page slide
// don't change the distance a row travels.
export function createListMotion(list, reduced) {
  let previous = null;
  let height = 0;
  const playing = new Map();

  function stop() {
    for (const animation of playing.values()) animation.cancel();
    playing.clear();
  }
  function play(node, frames, options = timing) {
    const animation = node.animate(frames, options);
    playing.set(node, animation);
    animation.onfinish = () => {
      if (playing.get(node) === animation) playing.delete(node);
    };
  }
  function update() {
    const rows = Array.from(list.children);
    if (
      previous &&
      previous.size === rows.length &&
      rows.every((row, i) => previous.get(row)?.index === i)
    )
      return;

    // Preserve the current visual position if another filter is tapped mid-move.
    const starts = new Map();
    let fromHeight = height;
    if (playing.has(list)) fromHeight = list.offsetHeight;
    for (const row of rows) {
      const old = previous?.get(row);
      if (!old) continue;
      const shift = playing.has(row)
        ? parseFloat(getComputedStyle(row).translate.split(" ")[1]) || 0
        : 0;
      starts.set(row, old.top + shift);
    }
    stop();
    const first = !previous;
    height = list.offsetHeight;
    previous = new Map(
      rows.map((row, index) => [row, { index, top: row.offsetTop }]),
    );
    if (reduced.matches) return;
    if (first) {
      rows.slice(0, 4).forEach((row, i) => {
        if (row.tagName === "BUTTON" || row.tagName === "LABEL")
          play(row, [{ translate: "0px 7px", opacity: 0 }, atRest], {
            ...timing,
            delay: i * 40,
            fill: "backwards",
          });
      });
      return;
    }

    if (fromHeight !== height)
      play(list, [{ height: fromHeight + "px" }, { height: height + "px" }]);
    for (const [row, { top }] of previous) {
      if (!starts.has(row)) {
        // New matches enter together while retained rows move into place.
        if (row.tagName === "BUTTON" || row.tagName === "LABEL")
          play(row, [{ opacity: 0 }, { opacity: 1 }], {
            duration: 150,
            easing: "ease-out",
          });
        continue;
      }
      const dy = starts.get(row) - top;
      if (dy)
        play(row, [
          { translate: "0px " + dy + "px", zIndex: 1 },
          { translate: "0px 0px", zIndex: 1 },
        ]);
    }
  }
  return { update, stop };
}
