import { useState } from "react";
import {
  ChevronDown,
  IceCreamBowl,
  Lightbulb,
  Pizza,
  Plus,
  Salad,
  Sandwich,
  Star,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { usePlanner } from "../lib/store";
import { content, cravingFoods } from "../lib/content";
import { fmt, id, localDate, round10, type Slot, slots } from "../lib/core";
import { PageTitle, Head, Stepper } from "./UI";
export default function Flex() {
  const { s, set, n, toast, go } = usePlanner();
  const [slot, ss] = useState<Slot>("Dinner");
  const budget = s.flexSize ?? round10(n.flex),
    total = cravingFoods.reduce((a, f) => a + (s.picks[f.id] || 0) * f.kcal, 0),
    diff = budget - total;
  const groups = Array.from(new Set(content.cravings.map((c) => c.group)));
  const msg =
    total === 0
      ? "Pick your star first. Share the starters and the dessert. Skip liquid sugar unless it is your star."
      : diff >= 0
        ? `Fits your flex meal with ${fmt(diff)} calories to spare. Enjoy it, then the next meal goes back to plan.`
        : diff >= -250
          ? `${fmt(-diff)} calories over. Share one item, or drop the drink, and it fits.`
          : `${fmt(-diff)} calories over. Make one thing your star and share the rest, or use your second flex meal.`;
  const log = () => {
    if (!total || budget <= 0) return;
    const entries = cravingFoods
      .filter((f) => s.picks[f.id] > 0)
      .map((f) => ({
        id: id(),
        date: localDate(),
        slot,
        foodId: f.id,
        name: f.name,
        serving: f.serving,
        kcal: f.kcal,
        protein: f.protein,
        qty: s.picks[f.id],
      }));
    set((a) => ({ ...a, entries: [...a.entries, ...entries], picks: {} }));
    toast("Flex meal added to today’s diary.");
    go(4);
  };
  return (
    <>
      <PageTitle
        icon={UtensilsCrossed}
        eyebrow="ROOM FOR YOUR FAVOURITES"
        title="Build a flex meal"
        text="Pick the food you’re really here for. Make the rest work around it."
      />
      <div className="plan-layout">
        <div className="stack">
          {groups.map((g, i) => {
            const Icon = [Pizza, Sandwich, Salad, IceCreamBowl, Wine][i];
            return (
              <section className="card" key={g}>
                <Head icon={Icon} title={g} />
                {cravingFoods
                  .filter((c) => c.category === g)
                  .map((c) => (
                    <div className="craving-row" key={c.id}>
                      <div>
                        <b>{c.name}</b>
                        <p>{fmt(c.kcal)} kcal per serving</p>
                      </div>
                      <Stepper
                        label={c.name}
                        value={s.picks[c.id] || 0}
                        onChange={(v) =>
                          set((a) => ({
                            ...a,
                            picks: { ...a.picks, [c.id]: v },
                          }))
                        }
                      />
                    </div>
                  ))}
              </section>
            );
          })}
        </div>
        <aside className="stack sticky-summary">
          <section className="card">
            <Head icon={Star} title="Your flex meal" />
            <label>
              Meal budget (kcal)
              <input
                type="number"
                min="1"
                max="5000"
                value={budget || ""}
                onChange={(e) =>
                  set((a) => ({
                    ...a,
                    flexSize: Math.min(5000, Math.max(0, +e.target.value)),
                  }))
                }
              />
            </label>
            {s.flexSize !== null && (
              <button
                className="text-btn"
                onClick={() => set((a) => ({ ...a, flexSize: null }))}
              >
                Use my calculated budget
              </button>
            )}
            {!budget && (
              <p className="error">Enter a meal budget above zero.</p>
            )}
            <div className="big-stat">
              {fmt(total)} <small>/ {fmt(budget)} kcal</small>
            </div>
            <div
              className={
                "bar flex-bar " +
                (diff < 0 ? "over" : total > budget * 0.8 ? "near" : "")
              }
            >
              <i
                style={{
                  width: `${Math.min(100, (total / (budget || 1)) * 100)}%`,
                }}
              />
            </div>
            <p className="soft-note" aria-live="polite">
              {msg}
            </p>
            <label>
              Diary meal slot
              <select value={slot} onChange={(e) => ss(e.target.value as Slot)}>
                {slots.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <button
              className="btn primary full"
              disabled={!total || !budget}
              onClick={log}
            >
              <Plus size={16} />
              Log this flex meal
            </button>
          </section>
          <details className="card rules">
            <summary>
              <Lightbulb size={19} />
              Five ordering rules
              <ChevronDown size={16} />
            </summary>
            <ol>
              <li>Choose one star you really want.</li>
              <li>Share a starter with your friends.</li>
              <li>Choose water unless a drink is your star.</li>
              <li>Share dessert, or save it for your next flex meal.</li>
              <li>Enjoy the meal. Go back to your plan at the next one.</li>
            </ol>
          </details>
        </aside>
      </div>
    </>
  );
}
