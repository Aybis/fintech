import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { loadWallet } from "@/lib/wallet";

const Wallet = createContext(null);
export const useWallet = () => useContext(Wallet);
export function WalletProvider({ children, initial }) {
  const [data, set] = useState(() => ({ ...loadWallet(), ...initial })),
    [failure, warn] = useState(false);
  const edit = useCallback(
    (fn) =>
      set((prev) => {
        const next = structuredClone(prev);
        fn(next);
        return next;
      }),
    [],
  );
  useEffect(() => {
    try {
      localStorage.setItem("maya3", JSON.stringify(data));
      warn(false);
    } catch {
      warn(true);
    }
    document.body.classList.toggle("dark", !!data.dark);
    document.body.classList.toggle("night", !!data.pageDark);
    document.querySelector('meta[name="theme-color"]').content = data.pageDark
      ? "#121212"
      : "#f9f9f9";
  }, [data]);
  return (
    <Wallet.Provider value={{ data, edit, set }}>
      {children}
      {failure && (
        <div
          role="alert"
          className="fixed bottom-2 left-3 z-[180] bg-black p-3 text-white"
        >
          Browser storage unavailable. Changes will last only for this session.
        </div>
      )}
    </Wallet.Provider>
  );
}

export const Navigation = createContext(null);
export const useNav = () => useContext(Navigation);
