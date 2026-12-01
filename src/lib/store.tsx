import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { defaults, calculate, type State } from "./core";
import {
  clearRecovery,
  readPlanner,
  persistPlanner,
  storageStatus,
  subscribeStorage,
} from "./persistence";
type Edition = { author: string; subtitle: string; kettle_tip: string };
type Store = {
  s: State;
  set: Dispatch<SetStateAction<State>>;
  tab: number;
  go: (n: number) => void;
  toast: (s: string) => void;
  message: string;
  n: ReturnType<typeof calculate>;
  gated: boolean;
  invalid: boolean;
  edition: Edition | null;
  clear: () => void;
  storageError: boolean;
};
const C = createContext<Store | null>(null);
// The hook intentionally shares the provider's context instance.
// eslint-disable-next-line react-refresh/only-export-components
export const usePlanner = () => {
  const v = useContext(C);
  if (!v) throw Error("Missing planner");
  return v;
};
export function StoreProvider({ children }: { children: ReactNode }) {
  const storageError = useSyncExternalStore(subscribeStorage, storageStatus);
  const [s, set] = useState<State>(readPlanner);
  const [tab, st] = useState(0),
    [message, sm] = useState(""),
    [edition, se] = useState<Edition | null>(null);
  useEffect(() => {
    persistPlanner(s);
  }, [s]);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const change = () => {
      document.documentElement.dataset.theme =
        s.theme === "system" ? (media.matches ? "dark" : "light") : s.theme;
    };
    change();
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [s.theme]);
  useEffect(() => {
    let alive = true;
    async function get() {
      let data;
      try {
        const path =
          location.hostname.endsWith(".vercel.app") &&
          document.querySelector('meta[name="planner-publisher"]')
            ? "./api/edition"
            : "./api/edition.json";
        const r = await fetch(path, { signal: AbortSignal.timeout(4000) });
        if (!r.ok) throw Error();
        data = await r.json();
      } catch {
        try {
          data = await (await fetch("./api/edition.json")).json();
        } catch {
          return;
        }
      }
      if (alive && typeof data.author === "string") se(data);
    }
    void get();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => sm(""), 3600);
    return () => clearTimeout(t);
  }, [message]);
  const go = useCallback((n: number) => {
    st(n);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const toast = useCallback((m: string) => sm(m), []);
  return (
    <C.Provider
      value={{
        s,
        set,
        tab,
        go,
        toast,
        message,
        n: calculate(s.profile),
        gated: s.profile.age < 18 || s.profile.safety,
        invalid:
          s.profile.age > 120 ||
          s.profile.age < 1 ||
          s.profile.weight < 20 ||
          s.profile.weight > 300 ||
          (s.profile.path === "Reducer" &&
            s.profile.goalWeight !== 0 &&
            (s.profile.goalWeight < 20 || s.profile.goalWeight > 300)),
        edition,
        clear: () => {
          clearRecovery();
          set(defaults());
          go(0);
          sm("Your saved planner data has been cleared.");
        },
        storageError,
      }}
    >
      {children}
    </C.Provider>
  );
}
