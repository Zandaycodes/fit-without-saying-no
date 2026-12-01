import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Dumbbell,
  Flower2,
  Heart,
  Leaf,
  NotebookPen,
  Salad,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { usePlanner } from "../lib/store";
import {
  fmt,
  round10,
  localDate,
  totals,
  type Profile,
  type Path,
} from "../lib/core";
import { content } from "../lib/content";
import { Head, Ring, Safe, disclaimer } from "./UI";
function Hero() {
  const { edition } = usePlanner();
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="hero-tag">
          <Sparkles size={13} />
          YOUR PERSONAL FITNESS PLANNER
        </span>
        <h1>
          Get fit.
          <br />
          <em>Keep the fun.</em>
        </h1>
        <p>Make room for your goals, and the food you love.</p>
        <span className="byline">
          <BookOpen size={14} />
          An ebook companion by <b>{edition?.author ?? "A. K. Das"}</b>
        </span>
      </div>
      <div className="hero-art">
        <div className="art-orbit" />
        <img
          src="./images/thali.webp"
          srcSet="./images/thali-small.webp 320w, ./images/thali-medium.webp 560w, ./images/thali.webp 900w"
          sizes="(max-width: 500px) 56vw, (max-width: 1100px) 45vw, 490px"
          width="780"
          height="520"
          alt="An illustrated thali of rice, roti, dal, paneer and fresh salad"
          fetchPriority="high"
        />
        <span className="art-note">
          Yes, this fits!
          <svg viewBox="0 0 58 35">
            <path d="M2 2q24 17 49 4q-17 3-12 19q4 8 13-2m-8 1 9-3-2 9" />
          </svg>
        </span>
      </div>
      <div className="hero-grain" />
    </section>
  );
}
function Details() {
  const { s, set } = usePlanner();
  const p = s.profile;
  const change = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    set((a) => ({
      ...a,
      edited: true,
      profile: { ...a.profile, [key]: value },
    }));
  return (
    <section className="card detail-card">
      <Head icon={SlidersHorizontal} title="Your details" />
      <span className="example-tag">
        <span />
        {s.edited ? "Your personal values" : "Example values filled in"}
      </span>
      <div className="field-pair">
        <label>
          Age
          <div className="unit-input">
            <input
              type="number"
              min="1"
              max="120"
              value={p.age || ""}
              onChange={(e) => change("age", Number(e.target.value))}
            />
            <span>years</span>
          </div>
        </label>
        <label>
          Weight
          <div className="unit-input">
            <input
              type="number"
              min="20"
              max="300"
              step="0.1"
              value={p.weight || ""}
              onChange={(e) => change("weight", Number(e.target.value))}
            />
            <span>kg</span>
          </div>
        </label>
      </div>
      <fieldset>
        <legend>Your path</legend>
        <div className="paths">
          {(["Balanced", "Reducer", "Builder"] as Path[]).map((v, i) => {
            const Icon = [Leaf, Scale, Dumbbell][i];
            return (
              <button
                className={p.path === v ? "active" : ""}
                key={v}
                aria-pressed={p.path === v}
                onClick={() => change("path", v)}
              >
                <Icon size={15} />
                {v}
              </button>
            );
          })}
        </div>
        <p className="hint">
          {p.path === "Balanced"
            ? "Stay steady and feel your best."
            : p.path === "Reducer"
              ? "A gentle deficit, without giving up favourites."
              : "Build strength with a little extra fuel."}
        </p>
      </fieldset>
      {p.path === "Reducer" && (
        <label>
          Goal weight <small>(optional)</small>
          <div className="unit-input">
            <input
              type="number"
              min="20"
              max="300"
              step="0.1"
              placeholder="Use current weight"
              value={p.goalWeight || ""}
              onChange={(e) => change("goalWeight", +e.target.value)}
            />
            <span>kg</span>
          </div>
        </label>
      )}
      <label>
        Activity level
        <div className="select-wrap">
          <Activity size={16} />
          <select
            value={p.activity}
            onChange={(e) => change("activity", +e.target.value)}
          >
            <option value="29">Lightly active</option>
            <option value="32">Moderately active</option>
            <option value="34.5">Very active</option>
          </select>
          <ChevronDown size={14} />
        </div>
      </label>
      <div className="safety-input">
        <ShieldCheck size={16} />
        <b>A quick safety check</b>
      </div>
      <label className="check-label">
        <input
          type="checkbox"
          checked={p.safety}
          onChange={(e) => change("safety", e.target.checked)}
        />
        <span>
          I am pregnant, have diabetes, thyroid or blood pressure issues, or
          food makes me feel panic or intense guilt.
        </span>
      </label>
      <span className="autosave">
        <Check size={13} />
        Saved on this device
      </span>
    </section>
  );
}
function Results() {
  const { s, n, set, go } = usePlanner();
  const gap = n.onPlan - n.closest;
  const avg = content.plans[n.closest].reduce((a, d) => a + d.protein, 0) / 7;
  const [explain, se] = useState(false);
  return (
    <section className="card results">
      <Head
        icon={Activity}
        title="Your daily numbers"
        extra={<span className="live-dot">Live estimate</span>}
      />
      <div className="results-main">
        <div className="ring-stack">
          <Ring value={round10(n.goal)} label="calories / day" />
          <span className="path-label">
            <Leaf size={12} />
            {s.profile.path} path
          </span>
        </div>
        <div className="metrics">
          <div className="metric lavender">
            <span className="m-icon">
              <Dumbbell />
            </span>
            <div>
              <h3>Protein target</h3>
              <span>
                {Math.round(n.low)}–{Math.round(n.high)} g range
              </span>
            </div>
            <b>
              {Math.round(n.protein)} <small>g</small>
            </b>
          </div>
          <div className="metric peach">
            <span className="m-icon">
              <UtensilsCrossed />
            </span>
            <div>
              <h3>Flex meals</h3>
              <span>{fmt(round10(n.flex))} kcal each</span>
            </div>
            <b>
              2 <small>/ week</small>
            </b>
          </div>
          <div className="metric mint">
            <span className="m-icon">
              <Salad />
            </span>
            <div>
              <h3>On-plan day</h3>
              <span>Your everyday target</span>
            </div>
            <b>
              {fmt(round10(n.onPlan))} <small>kcal</small>
            </b>
          </div>
        </div>
      </div>
      <div className="recommend">
        <span className="recommend-book">
          <BookOpen size={23} />
        </span>
        <div>
          <span className="overline">YOUR CLOSEST MATCH</span>
          <h3>The {fmt(n.closest)} calorie plan</h3>
          <p>
            A starting point for your {fmt(round10(n.onPlan))} kcal on-plan day.
          </p>
        </div>
        <button
          className="round-arrow"
          aria-label="Open closest 7-day plan"
          onClick={() => {
            set((a) => ({ ...a, level: n.closest }));
            go(1);
          }}
        >
          <ArrowRight size={19} />
        </button>
      </div>
      <div className="result-actions">
        <button
          className="btn primary"
          onClick={() => {
            set((a) => ({ ...a, level: n.closest }));
            go(1);
          }}
        >
          View my 7-day plan <ArrowRight size={16} />
        </button>
        <button
          className="text-btn"
          onClick={() => se(!explain)}
          aria-expanded={explain}
        >
          <CircleHelp size={15} />
          How it works <ChevronDown size={13} />
        </button>
      </div>
      {explain && (
        <div className="explanation">
          <b>Your numbers, explained</b>
          <p>
            Maintenance: {fmt(round10(n.maintenance))} kcal. Your path sets the
            daily goal, with 85% for on-plan days and 15% of the weekly goal
            shared between two flex meals.
          </p>
          <p>
            Protein uses{" "}
            {s.profile.path === "Reducer" && s.profile.goalWeight
              ? "goal"
              : "current"}{" "}
            weight × 1.8 g, with a range of 1.6–2.0 g per kg.
          </p>
        </div>
      )}
      {(Math.abs(gap) >= 60 ||
        n.onPlan < 1600 ||
        n.onPlan > 2800 ||
        n.protein - avg >= 10) && (
        <details className="adjustments">
          <summary>
            <Sparkles size={14} />
            Make this plan fit you <ChevronDown size={14} />
          </summary>
          {Math.abs(gap) >= 60 && (
            <p>
              {gap > 0 ? "Add" : "Remove"} about {fmt(round10(Math.abs(gap)))}{" "}
              calories. One roti is about 105, one banana 90, a glass of milk
              170.
            </p>
          )}
          {(n.onPlan < 1600 || n.onPlan > 2800) && (
            <p>
              Treat the plan as a template, not a prescription. Consider asking
              a dietitian to tailor it to you.
            </p>
          )}
          {n.protein - avg >= 10 && (
            <p>
              Your protein target is above this plan’s average. Add 30 g soya
              chunks (+15 g protein) or a glass of milk (+8 g).
            </p>
          )}
        </details>
      )}
    </section>
  );
}
function Workout() {
  const { s, set } = usePlanner();
  const [hh, mm] = s.gym.split(":").map(Number),
    start = hh * 60 + mm,
    end = start + s.duration;
  const time = (m: number) =>
    `${String(Math.floor(((m + 1440) % 1440) / 60)).padStart(2, "0")}:${String(((m + 1440) % 1440) % 60).padStart(2, "0")}${m >= 1440 ? " (+1 day)" : m < 0 ? " (day before)" : ""}`;
  return (
    <section className="card">
      <Head
        icon={Dumbbell}
        title="Your workout anchor"
        sub="A simple rhythm around your gym time."
      />
      <div className="field-pair">
        <label>
          Gym start
          <input
            type="time"
            value={s.gym}
            onChange={(e) =>
              e.target.value && set((a) => ({ ...a, gym: e.target.value }))
            }
          />
        </label>
        <label>
          Length (minutes)
          <input
            type="number"
            min="1"
            max="240"
            value={s.duration || ""}
            onChange={(e) =>
              set((a) => ({
                ...a,
                duration: Math.min(240, Math.max(0, +e.target.value)),
              }))
            }
          />
        </label>
      </div>
      {s.duration > 0 ? (
        <div className="schedule">
          {[
            ["Meal before", time(start - 150)],
            ["Train", `${time(start)}–${time(end)}`],
            ["Meal after", `By ${time(end + 60)}`],
          ].map(([a, b]) => (
            <div key={a}>
              <Clock3 size={16} />
              <span>{a}</span>
              <b>{b}</b>
            </div>
          ))}
        </div>
      ) : (
        <p className="hint">Enter a workout length from 1 to 240 minutes.</p>
      )}
      {end + 60 > 1290 && (
        <p className="soft-note">
          Late gym: keep the meal after lighter with protein, and put your flex
          meal at lunch the next day or on a rest day.
        </p>
      )}
    </section>
  );
}
export default function Numbers() {
  const { s, set, gated, invalid, go } = usePlanner();
  const t = totals(s.entries.filter((e) => e.date === localDate()));
  return (
    <>
      <Hero />
      {s.notice && (
        <aside className="notice">
          <ShieldCheck size={20} />
          <p>
            <b>General information, not medical advice.</b>{" "}
            {disclaimer.split("advice. ")[1]}
          </p>
          <button
            className="icon-btn"
            aria-label="Dismiss health notice"
            onClick={() => set((a) => ({ ...a, notice: false }))}
          >
            <X size={16} />
          </button>
        </aside>
      )}
      <div className="dashboard-grid">
        <Details />
        <div className="right-stack">
          {gated || invalid ? (
            <Safe />
          ) : (
            <>
              <Results />
              <div className="today-mini">
                <span className="iconbox peach">
                  <NotebookPen size={19} />
                </span>
                <div>
                  <b>Today’s diary</b>
                  <p>
                    {t.kcal
                      ? `${fmt(t.kcal)} kcal · ${Math.round(t.protein)} g ${t.unknown ? "known " : ""}protein`
                      : "Your next meal is a fresh start."}
                  </p>
                </div>
                <button className="text-btn" onClick={() => go(4)}>
                  Open diary <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      {!gated && !invalid && (
        <div className="below-grid">
          <Workout />
          <section className="card mindful">
            <span className="iconbox sun">
              <Heart size={21} />
            </span>
            <span className="overline">A LITTLE REMINDER</span>
            <h2>Consistency, not perfection.</h2>
            <p>
              One meal doesn’t make or break your week. Enjoy your favourites,
              then come back to your usual plan.
            </p>
            <div className="decor-leaf">
              <Flower2 size={54} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
