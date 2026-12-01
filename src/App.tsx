import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  Check,
  ChevronDown,
  Dumbbell,
  LockKeyhole,
  Moon,
  NotebookPen,
  Scale,
  ShoppingBasket,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from "lucide-react";
import { StoreProvider, usePlanner } from "./lib/store";
import Numbers from "./components/Numbers";
const Plan = lazy(() =>
  import("./components/Plan").then((module) => ({ default: module.Plan })),
);
const Groceries = lazy(() =>
  import("./components/Plan").then((module) => ({ default: module.Groceries })),
);
const Flex = lazy(() => import("./components/Flex"));
import MobileFlexBudget from "./components/MobileFlexBudget";
const Weekly = lazy(() => import("./components/Weekly"));
import DataTools from "./components/DataTools";
import { Safe, disclaimer } from "./components/UI";
const Diary = lazy(() => import("./components/Diary"));
const names = [
  "My numbers",
  "7-day plan",
  "Groceries",
  "Flex meal",
  "Food diary",
  "Weekly check",
];
const icons = [
  Activity,
  BookOpen,
  ShoppingBasket,
  UtensilsCrossed,
  NotebookPen,
  Scale,
];
function Logo() {
  return (
    <span className="brand">
      <span className="brand-plate">
        <Dumbbell size={30} strokeWidth={2.5} />
      </span>
      <span className="wordmark">
        FIT WITHOUT SAYING NO<small>THE PLANNER</small>
      </span>
    </span>
  );
}
function Planner() {
  const { s, set, tab, go, message, gated, invalid, storageError, edition } =
    usePlanner();
  const nav = useRef<HTMLDivElement>(null),
    [dark, sd] = useState(false);
  useEffect(() => {
    const check = () => sd(document.documentElement.dataset.theme === "dark");
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => obs.disconnect();
  }, []);
  const [systemOpen, sso] = useState(false);
  return (
    <>
      <a className="skip" href="#main">
        Jump to planner
      </a>
      <header className="topbar">
        <div className="header-inner">
          <button
            className="home-brand"
            title="Return to My numbers"
            onClick={() => go(0)}
          >
            <Logo />
          </button>
          <div className="header-right">
            <span className="tagline">
              <Sparkles size={15} />
              {edition?.subtitle ?? "A little balance goes a long way"}
            </span>
            <span className="header-divider" />
            <button
              className="theme-btn"
              title={`Switch to ${dark ? "light" : "dark"} mode`}
              aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
              onClick={() =>
                set((a) => ({ ...a, theme: dark ? "light" : "dark" }))
              }
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </div>
      </header>
      <div className="nav-shell">
        <nav
          className="tabbar"
          ref={nav}
          aria-label="Planner sections"
          role="tablist"
        >
          {names.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                id={`tab-${i}`}
                role="tab"
                aria-label={i === 2 ? "Groceries · shopping list" : name}
                aria-selected={tab === i}
                aria-controls="planner-panel"
                tabIndex={tab === i ? 0 : -1}
                className={tab === i ? "chosen" : ""}
                onClick={() => go(i)}
                onKeyDown={(e) => {
                  let next = i;
                  if (e.key === "ArrowRight") next = (i + 1) % 6;
                  else if (e.key === "ArrowLeft") next = (i + 5) % 6;
                  else if (e.key === "Home") next = 0;
                  else if (e.key === "End") next = 5;
                  else return;
                  e.preventDefault();
                  go(next);
                  nav.current?.querySelectorAll("button")[next]?.focus();
                }}
              >
                <Icon size={17} strokeWidth={1.9} />
                <span className="nav-full">{name}</span>
                <span className="nav-short">
                  {["Numbers", "Plan", "Shop", "Flex", "Diary", "Week"][i]}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
      <main id="main" className="main-wrap">
        {tab === 3 && !gated && !invalid && <MobileFlexBudget />}
        {storageError && (
          <p className="notice">
            Browser storage is unavailable. Your planner works for this visit;
            export a backup before leaving.
          </p>
        )}
        <div
          key={tab}
          id="planner-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className={tab === 0 ? "numbers-panel" : "panel-enter"}
        >
          <Suspense
            fallback={
              <div className="card loading" role="status">
                Opening {names[tab].toLowerCase()}…
              </div>
            }
          >
            {tab === 0 ? (
              <Numbers />
            ) : gated || invalid ? (
              <Safe />
            ) : tab === 1 ? (
              <Plan />
            ) : tab === 2 ? (
              <Groceries />
            ) : tab === 3 ? (
              <Flex />
            ) : tab === 4 ? (
              <Suspense
                fallback={
                  <div className="card loading">Opening your food diary…</div>
                }
              >
                <Diary />
              </Suspense>
            ) : (
              <Weekly />
            )}
          </Suspense>
        </div>
      </main>
      <footer className="footer">
        <div className="footer-top">
          <span>
            <LockKeyhole size={14} />
            Your data stays on this device.
          </span>
          <DataTools />
        </div>
        <p>{disclaimer}</p>
        <div className="footer-end">
          <span>Fit Without Saying No · A. K. Das</span>
          <button
            className="text-btn"
            onClick={() => sso(!systemOpen)}
            aria-expanded={systemOpen}
          >
            Display & install <ChevronDown size={13} />
          </button>
        </div>
        {systemOpen && (
          <div className="install-panel">
            <label>
              Appearance
              <select
                value={s.theme}
                onChange={(e) =>
                  set((a) => ({
                    ...a,
                    theme: e.target.value as typeof s.theme,
                  }))
                }
              >
                <option value="system">Follow system</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <p>
              Keep your planner handy: use your browser’s Install app or Add to
              Home Screen option. After the first complete visit, the planner
              works offline.
            </p>
          </div>
        )}
      </footer>
      <div
        className={"toast " + (message ? "show" : "")}
        role="status"
        aria-live="polite"
      >
        {message && (
          <>
            <Check size={15} />
            {message}
          </>
        )}
      </div>
    </>
  );
}
export default function App() {
  return (
    <StoreProvider>
      <Planner />
    </StoreProvider>
  );
}
