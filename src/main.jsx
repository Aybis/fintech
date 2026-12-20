import { StrictMode, useState, useCallback, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { WalletProvider } from "@/hooks/useWallet";
import { Showcase } from "@/pages/Showcase";
import { LiveWallet } from "@/components/templates/Phone";
import "./styles/index.css";

function App() {
  const [viewer, set] = useState(null);
  const onOpen = useCallback(
    (name, list = [name]) => set({ list, index: list.indexOf(name) }),
    [],
  );
  useEffect(() => {
    const shortcut = () => {
      if (location.hash === "#wallet") onOpen("Home");
      else if (location.hash === "#screens")
        document.getElementById("screens").scrollIntoView();
    };
    shortcut();
    window.addEventListener("hashchange", shortcut);
    return () => window.removeEventListener("hashchange", shortcut);
  }, [onOpen]);
  function close() {
    set(null);
    if (location.hash === "#wallet")
      history.replaceState(null, "", location.pathname + location.search);
  }
  function step(delta) {
    set((prev) =>
      prev?.list[prev.index + delta]
        ? { ...prev, index: prev.index + delta }
        : prev,
    );
  }
  return (
    <WalletProvider>
      <Showcase onOpen={onOpen} viewer={viewer} />
      {viewer && (
        <LiveWallet
          key={viewer.index}
          viewer={viewer}
          onStep={step}
          onClose={close}
        />
      )}
    </WalletProvider>
  );
}
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
