import { useState } from "react";
import {
  BookOpen,
  ArrowRight,
  ClipboardList,
  Coffee,
  Egg,
  Flame,
  Leaf,
  Milk,
  Moon,
  Plus,
  Salad,
  ShoppingBasket,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from "lucide-react";
import { m, domAnimation, LazyMotion, useReducedMotion } from "framer-motion";
import { usePlanner } from "../lib/store";
import { content } from "../lib/content";
import { fmt, id, localDate, type Entry, type Slot } from "../lib/core";
import { Head, PageTitle, Bar, Levels } from "./UI";
const quantity = (n: number) =>
  Number.isInteger(n)
    ? String(n)
    : n % 1 === 0.5
      ? `${Math.floor(n) || ""}½`
      : String(n);
const icons = [Coffee, Sun, Leaf, UtensilsCrossed, Moon];
export function Plan() {
  const reduced = useReducedMotion();
  const { s, set, n, go, toast, edition } = usePlanner(),
    d = content.plans[s.level][s.day];
  const log = () => {
    const entries: Entry[] = d.meals.flatMap(([slot, foods]) =>
      foods.map(([key, qty]) => {
        const f =
          key === "FLEX"
            ? [
                "Flex meal allowance",
                "1 planned meal",
                ...content.flex[s.level],
              ]
            : content.foods[key];
        return {
          id: id(),
          date: localDate(),
          slot: (slot.startsWith("Before")
            ? "Before bed"
            : slot.split(/[ (:]/)[0]) as Slot,
          foodId: key,
          name: String(f[0]),
          serving: String(f[1]),
          kcal: Number(f[2]),
          protein: Number(f[3]),
          qty,
        };
      }),
    );
    set((a) => ({ ...a, entries: [...a.entries, ...entries] }));
    toast("Day added to today’s food diary.");
    go(4);
  };
  return (
    <LazyMotion features={domAnimation}>
      <PageTitle
        icon={BookOpen}
        eyebrow="YOUR WEEK, SIMPLIFIED"
        title="Your 7-day plan"
        text="Familiar food, practical portions, and room for your favourites."
      />
      <section className="card">
        <Levels />
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => (
            <button
              key={i}
              className={s.day === i ? "selected" : ""}
              aria-pressed={s.day === i}
              onClick={() => set((a) => ({ ...a, day: i }))}
            >
              Day {i + 1}
              {i === 6 && <small>FLEX</small>}
            </button>
          ))}
        </div>
      </section>
      <div className="plan-layout">
        <section className="card">
          <Head
            icon={Salad}
            title={`Day ${s.day + 1} menu`}
            extra={<span className="tag mint">{fmt(d.kcal)} kcal</span>}
          />
          <div className="meals">
            {d.meals.map(([slot, foods], i) => {
              const Icon = icons[i];
              return (
                <m.article
                  key={s.day + slot}
                  initial={reduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="meal"
                >
                  <span
                    className={
                      "meal-icon " +
                      ["sun", "mint", "peach", "lavender", "mint"][i]
                    }
                  >
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3>{slot}</h3>
                    {foods.map(([key, q]) =>
                      key === "FLEX" ? (
                        <div key={key}>
                          <p>
                            {fmt(content.flex[s.level][0])} kcal ·{" "}
                            {content.flex[s.level][1]} g protein estimate
                          </p>
                          <button className="text-btn" onClick={() => go(3)}>
                            Build a flex meal <ArrowRight size={14} />
                          </button>
                        </div>
                      ) : (
                        <p key={key}>
                          {content.foods[key][0]}{" "}
                          <span className="muted">
                            · {quantity(q)} × {content.foods[key][1]}
                          </span>
                        </p>
                      ),
                    )}
                  </div>
                </m.article>
              );
            })}
          </div>
          <button className="btn primary" onClick={log}>
            <Plus size={16} />
            Log this day
          </button>
          <p className="hint">
            Adds the whole menu to today’s diary. Adjust servings there.
          </p>
        </section>
        <div className="stack">
          <section className="card">
            <Head icon={Flame} title="Day at a glance" />
            <div className="big-stat">
              {fmt(d.kcal)} <small>kcal</small>
            </div>
            <div className="spread">
              <span>Protein</span>
              <b>
                {d.protein} / {Math.round(n.protein)} g
              </b>
            </div>
            <Bar value={d.protein} max={n.protein} label="Daily protein" />
          </section>
          <section className="card tinted">
            <Head icon={Sparkles} title="Good to know" />
            {[
              [
                Coffee,
                "Kettle skills",
                edition?.kettle_tip ??
                  "Use your kettle for hot water. Prepare oats in a bowl and follow the packet directions.",
              ],
              [
                UtensilsCrossed,
                "Your second flex meal",
                "Swap another planned meal for a flex meal, rather than adding it on top.",
              ],
              [
                Salad,
                "Mess food varies",
                "An oily serving may add 40–50 kcal per katori. Use these numbers as a guide.",
              ],
              [
                Egg,
                "An easy egg swap",
                "Two eggs give about 12 g protein and 140 kcal.",
              ],
            ].map(([Icon, title, body]) => {
              const I = Icon as typeof Coffee;
              return (
                <div className="tip" key={String(title)}>
                  <I size={17} />
                  <div>
                    <b>{String(title)}</b>
                    <p>{String(body)}</p>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </LazyMotion>
  );
}
export function Groceries() {
  const { s, set, toast } = usePlanner(),
    items = content.groceries[s.level];
  const [fallback, sf] = useState("");
  const unit = (q: number, u: string) =>
    u === "ml" && q >= 1000 ? `${q / 1000} L` : `${q} ${u}`;
  const count = items.filter(([name]) => s.checks[s.level + name]).length;
  const copy = async () => {
    const text =
      `${fmt(s.level)} calorie plan · weekly groceries\n` +
      items
        .map(
          ([name, q, u]) =>
            `${s.checks[s.level + name] ? "☑" : "☐"} ${name}: ${unit(q, u)}`,
        )
        .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast("Grocery list copied.");
    } catch {
      sf(text);
    }
  };
  return (
    <>
      <PageTitle
        icon={ShoppingBasket}
        eyebrow="SHOP WITH A PLAN"
        title="Your groceries"
        text="One useful list for the week. Tick things off as you go."
      />
      <div className="plan-layout">
        <section className="card">
          <Levels />
          <div className="spread section-line">
            <h2>Weekly checklist</h2>
            <span className="tag mint">
              {count} of {items.length}
            </span>
          </div>
          <Bar value={count} max={items.length} label="Groceries checked" />
          {items.map(([name, q, u]) => (
            <label
              className={
                "grocery-row " + (s.checks[s.level + name] ? "done" : "")
              }
              key={name}
            >
              <input
                type="checkbox"
                checked={!!s.checks[s.level + name]}
                onChange={(e) =>
                  set((a) => ({
                    ...a,
                    checks: { ...a.checks, [s.level + name]: e.target.checked },
                  }))
                }
              />
              <span>{name}</span>
              <b>{unit(q, u)}</b>
            </label>
          ))}
          <button className="btn primary" onClick={copy}>
            <ClipboardList size={16} />
            Copy list
          </button>
          {fallback && (
            <label>
              Copy this list manually
              <textarea
                readOnly
                value={fallback}
                onFocus={(e) => e.target.select()}
              />
            </label>
          )}
        </section>
        <div className="stack">
          <section className="card">
            <Head icon={Leaf} title="Budget, your way" />
            {[
              ["Best value", "Soya chunks, dals and chana, peanuts, sattu."],
              ["Good value", "Milk, curd, oats, poha, bread."],
              ["Premium", "Paneer."],
            ].map(([a, b], i) => (
              <div className="budget-tier" key={a}>
                <span className={"tag " + ["mint", "sun", "lavender"][i]}>
                  {a}
                </span>
                <p>{b}</p>
              </div>
            ))}
          </section>
          <section className="card">
            <Head icon={Milk} title="Simple swaps" />
            {content.swaps.map(([a, b]) => (
              <div className="swap" key={a}>
                <b>{a}</b>
                <p>
                  <ArrowRight size={13} />
                  {b}
                </p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
