export const mainTabs = ["Home", "Cards", "Activity", "Profile"];

export function startNavigation({ list, index }) {
  return {
    list,
    index,
    serial: 0,
    stack: [{ id: 0, name: list[index], params: {} }],
    transition: null,
  };
}

// A stack entry owns its React state and scroll position. Keep the departing
// entry alive until both sides of the transition have finished.
export function navigate(state, action) {
  const { stack, index, list, serial } = state;
  const current = stack.at(-1),
    previous = stack.at(-2);
  const page = (name, params = {}) => ({ id: serial + 1, name, params });
  function move(stack, kind, nextIndex = index) {
    return {
      ...state,
      stack,
      index: nextIndex,
      serial: serial + 1,
      transition: {
        kind: stack.at(-1).name === "Activity" ? "activity" : kind,
        from: current,
      },
    };
  }
  if (action.type === "finish")
    return action.serial === serial ? { ...state, transition: null } : state;
  if (action.type === "step") {
    const next = index + action.delta;
    if (!list[next]) return state;
    return move(
      [page(list[next])],
      action.delta > 0 ? "next" : "previous",
      next,
    );
  }
  if (action.type === "back")
    return move(previous ? stack.slice(0, -1) : [page("Home")], "back");

  const { name, params } = action;
  if (name === "Amount" && current.name === "Review payment") {
    if (
      previous &&
      ["Amount", "Send", "Request amount", "Add money", "Buy Apple"].includes(
        previous.name,
      )
    )
      return move(stack.slice(0, -1), "back");
    return move([...stack.slice(0, -1), page(name, params)], "back");
  }
  if (mainTabs.includes(name)) {
    if (current.name === name) return state;
    if (previous?.name === name) return move(stack.slice(0, -1), "back");
    const from = mainTabs.indexOf(current.name),
      to = mainTabs.indexOf(name);
    return move(
      [page(name, params)],
      from < 0 ? "back" : to > from ? "tab-right" : "tab-left",
    );
  }
  if (name === "Completed") return move([page(name, params)], "complete");
  return move([...stack, page(name, params)], "forward");
}
