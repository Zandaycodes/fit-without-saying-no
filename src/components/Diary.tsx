import { useMemo, useState, type FormEvent } from "react";
import {
  Edit3,
  Leaf,
  NotebookPen,
  Plus,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { usePlanner } from "../lib/store";
import {
  fmt,
  id,
  localDate,
  prettyDate,
  rankFood,
  round10,
  slots,
  totals,
  type Food,
  type Slot,
} from "../lib/core";
import { planFoods, cravingFoods } from "../lib/content";
import catalogue from "../data/foods.json";
import { Bar, Head, PageTitle, Ring, Stepper } from "./UI";
const base: Food[] = [
  ...planFoods,
  ...(catalogue.foods as Food[]),
  ...cravingFoods,
];
function OwnForm({ food, onClose }: { food?: Food; onClose: () => void }) {
  const { set, toast } = usePlanner();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = new FormData(e.currentTarget),
      name = String(v.get("name")).trim(),
      serving = String(v.get("serving")).trim();
    if (name.length < 2 || !serving) {
      se("Enter a name of at least two letters and a serving size.");
      return;
    }
    const f: Food = {
      id: food?.id ?? "own-" + id(),
      name,
      serving,
      kcal: Number(v.get("kcal")),
      protein: Number(v.get("protein")),
      category: String(v.get("category")),
      veg: v.get("veg") as Food["veg"],
      aliases: [],
      kettle: v.get("kettle") === "on",
      tier: String(v.get("tier")),
      grams: null,
      source: "Yours",
    };
    set((a) => ({
      ...a,
      custom: [...a.custom.filter((x) => x.id !== f.id), f],
      entries: a.entries.map((x) =>
        x.foodId === f.id
          ? {
              ...x,
              name: f.name,
              serving: f.serving,
              kcal: f.kcal,
              protein: f.protein,
            }
          : x,
      ),
    }));
    toast(food ? "Your food was updated." : "Your food is ready to add.");
    onClose();
  }
  const [error, se] = useState("");
  return (
    <form className="own-form" onSubmit={submit}>
      <div className="spread">
        <h3>{food ? "Edit your food" : "Add your own food"}</h3>
        <button
          type="button"
          className="icon-btn"
          aria-label="Close food editor"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </div>
      <div className="field-pair">
        <label>
          Food name
          <input
            required
            minLength={2}
            maxLength={40}
            name="name"
            defaultValue={food?.name}
            placeholder="e.g. Home-style dal"
          />
        </label>
        <label>
          Serving label
          <input
            required
            maxLength={80}
            name="serving"
            defaultValue={food?.serving}
            placeholder="e.g. 1 small bowl"
          />
        </label>
        <label>
          Calories per serving
          <input
            required
            type="number"
            min="0"
            max="2000"
            name="kcal"
            defaultValue={food?.kcal}
          />
        </label>
        <label>
          Protein (g)
          <input
            required
            type="number"
            min="0"
            max="200"
            step="0.1"
            name="protein"
            defaultValue={food?.protein ?? undefined}
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={food?.category}>
            {[
              "Home cooking",
              "Grains & staples",
              "Pulses & protein",
              "Dairy",
              "Fruit",
              "Vegetables",
              "Snack",
              "Drink",
            ].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          Food type
          <select name="veg" defaultValue={food?.veg}>
            {["Veg", "Egg", "Non-veg"].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Budget tier
        <select name="tier" defaultValue={food?.tier ?? "Not rated"}>
          {["Not rated", "Best value", "Good value", "Premium"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label className="check-label">
        <input type="checkbox" name="kettle" defaultChecked={food?.kettle} />
        Kettle-friendly
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="btn primary" type="submit">
        Save food
      </button>
    </form>
  );
}
export default function Diary() {
  const { s, set, n, toast } = usePlanner();
  const [date, sd] = useState(localDate()),
    [slot, ss] = useState<Slot>("Breakfast"),
    [query, sq] = useState(""),
    [veg, sv] = useState(false),
    [kettle, sk] = useState(false),
    [hp, sh] = useState(false),
    [tier, st] = useState("All budgets"),
    [cat, sc] = useState("All categories"),
    [sort, so] = useState("Best match"),
    [limit, sl] = useState(10),
    [editor, sed] = useState<Food | null | undefined>(undefined),
    [filters, sf] = useState(false),
    [weight, sw] = useState(String(s.weights[date] ?? "")),
    [we, swe] = useState("");
  const entries = s.entries.filter((e) => e.date === date),
    t = totals(entries),
    foods = useMemo(() => [...s.custom, ...base], [s.custom]);
  const remaining = Math.max(0, round10(n.goal) - t.kcal);
  const filtered = useMemo(
    () =>
      foods
        .map((f) => ({ f, rank: rankFood(f, query) }))
        .filter(
          ({ f, rank }) =>
            rank > 0 &&
            (!veg || ["Veg", "Egg"].includes(f.veg)) &&
            (!kettle || f.kettle) &&
            (!hp || (f.kcal > 0 && (f.protein ?? 0) / f.kcal >= 0.1)) &&
            (tier === "All budgets" || f.tier === tier) &&
            (cat === "All categories" || f.category === cat),
        )
        .sort((a, b) =>
          sort === "Lowest calories"
            ? a.f.kcal - b.f.kcal
            : sort === "Protein per calorie"
              ? (b.f.protein ?? 0) / (b.f.kcal || 1) -
                (a.f.protein ?? 0) / (a.f.kcal || 1)
              : b.rank - a.rank,
        ),
    [foods, query, veg, kettle, hp, tier, cat, sort],
  );
  const gap = foods
    .filter(
      (f) =>
        f.kcal <= remaining &&
        f.kcal > 0 &&
        (f.protein ?? 0) > 0 &&
        (!veg || ["Veg", "Egg"].includes(f.veg)) &&
        (!kettle || f.kettle) &&
        (cat === "All categories" || f.category === cat) &&
        (tier === "All budgets" || f.tier === tier) &&
        (!hp || (f.protein ?? 0) / f.kcal >= 0.1),
    )
    .sort((a, b) => (b.protein ?? 0) - (a.protein ?? 0))
    .slice(0, 5);
  const add = (f: Food) => {
    set((a) => {
      const exist = a.entries.find(
        (e) =>
          e.date === date &&
          e.slot === slot &&
          e.foodId === f.id &&
          e.qty <= 99,
      );
      return {
        ...a,
        entries: exist
          ? a.entries.map((e) =>
              e.id === exist.id ? { ...e, qty: e.qty + 1 } : e,
            )
          : [
              ...a.entries,
              {
                id: id(),
                date,
                slot,
                foodId: f.id,
                name: f.name,
                serving: f.serving,
                kcal: f.kcal,
                protein: f.protein,
                qty: 1,
              },
            ],
      };
    });
    toast(`${f.name} added to ${slot.toLowerCase()}.`);
  };
  const setDate = (v: string) => {
    sd(v);
    sw(String(s.weights[v] ?? ""));
    swe("");
  };
  return (
    <>
      <PageTitle
        icon={NotebookPen}
        eyebrow="YOUR PRIVATE FOOD JOURNAL"
        title="Food diary"
        text="Log what you eat, in portions that make sense to you."
      />
      <div className="diary-summary card">
        <div>
          <span className="overline">DAILY OVERVIEW</span>
          <h2>{date === localDate() ? "Today" : prettyDate(date)}</h2>
          <label className="sr-only" htmlFor="diary-date">
            Diary date
          </label>
          <select
            id="diary-date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          >
            {Array.from({ length: 7 }, (_, i) => localDate(-i)).map((d, i) => (
              <option key={d} value={d}>
                {i === 0 ? "Today · " : ""}
                {prettyDate(d)}
              </option>
            ))}
          </select>
        </div>
        <Ring value={t.kcal} label="kcal eaten" progress={t.kcal / n.goal} />
        <div className="diary-bars">
          <div className="spread">
            <b>Calories</b>
            <span>
              {fmt(t.kcal)} / {fmt(round10(n.goal))} kcal
            </span>
          </div>
          <Bar value={t.kcal} max={n.goal} label="Calories eaten" />
          <div className="spread">
            <b>Protein</b>
            <span>
              {t.protein.toFixed(1)} / {Math.round(n.protein)} g
            </span>
          </div>
          <Bar value={t.protein} max={n.protein} label="Protein logged" />
          {t.unknown && (
            <p className="hint">
              Some items have no listed protein. This is the known total.
            </p>
          )}
        </div>
      </div>
      <div className="plan-layout diary-layout">
        <section className="card">
          <Head icon={Search} title="Find a food" />
          <div className="search-field">
            <Search size={18} />
            <input
              aria-label="Search foods"
              placeholder="Search roti, dahi, chawal…"
              value={query}
              onChange={(e) => {
                sq(e.target.value);
                sl(10);
              }}
            />
            {query && (
              <button
                className="icon-btn"
                aria-label="Clear search"
                onClick={() => sq("")}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <div className="filter-line">
            <button
              className={"chip " + (veg ? "selected" : "")}
              onClick={() => sv(!veg)}
              aria-pressed={veg}
            >
              <Leaf size={13} />
              Veg / Egg
            </button>
            <button
              className={"chip " + (kettle ? "selected" : "")}
              onClick={() => sk(!kettle)}
              aria-pressed={kettle}
            >
              Kettle-friendly
            </button>
            <button
              className={"chip " + (hp ? "selected" : "")}
              onClick={() => sh(!hp)}
              aria-pressed={hp}
            >
              High protein
            </button>
            <button
              className="icon-btn"
              aria-label="More search filters"
              aria-expanded={filters}
              onClick={() => sf(!filters)}
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>
          {filters && (
            <div className="field-pair filter-more">
              <label>
                Budget
                <select value={tier} onChange={(e) => st(e.target.value)}>
                  {[
                    "All budgets",
                    "Best value",
                    "Good value",
                    "Premium",
                    "Not rated",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Category
                <select value={cat} onChange={(e) => sc(e.target.value)}>
                  {[
                    "All categories",
                    ...Array.from(new Set(foods.map((f) => f.category))).sort(),
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Sort by
                <select value={sort} onChange={(e) => so(e.target.value)}>
                  {["Best match", "Protein per calorie", "Lowest calories"].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    ),
                  )}
                </select>
              </label>
            </div>
          )}
          <div className="add-to">
            <label>
              Add food to
              <select value={slot} onChange={(e) => ss(e.target.value as Slot)}>
                {slots.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="spread">
            <span className="hint" aria-live="polite">
              {filtered.length} matching foods
            </span>
            <button className="text-btn" onClick={() => sed(null)}>
              <Plus size={14} />
              Add your own food
            </button>
          </div>
          {editor !== undefined && (
            <OwnForm
              key={editor?.id ?? "new"}
              food={editor ?? undefined}
              onClose={() => sed(undefined)}
            />
          )}
          <div className="food-results">
            {filtered.slice(0, limit).map(({ f }) => (
              <div className="food-row" key={f.id}>
                <div>
                  <b>{f.name}</b>
                  {f.source === "Yours" && (
                    <span className="tag lavender">Yours</span>
                  )}
                  <p>
                    {f.serving} · {fmt(f.kcal)} kcal ·{" "}
                    {f.protein === null
                      ? "Protein not listed"
                      : `${f.protein} g protein`}
                  </p>
                  {f.source === "Yours" && (
                    <div className="own-actions">
                      <button className="text-btn" onClick={() => sed(f)}>
                        <Edit3 size={12} />
                        Edit
                      </button>
                      <button
                        className="text-btn danger-text"
                        onClick={() => {
                          set((a) => ({
                            ...a,
                            custom: a.custom.filter((x) => x.id !== f.id),
                          }));
                          toast(
                            "Food removed from your library. Past diary entries are kept.",
                          );
                        }}
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
                <button
                  className="add-circle"
                  aria-label={`Add ${f.name} to ${slot}`}
                  onClick={() => add(f)}
                >
                  <Plus size={16} />
                </button>
              </div>
            ))}
            {!filtered.length && (
              <p className="empty">
                No matches yet. Try another name, change your filters, or add
                your own food.
              </p>
            )}
          </div>
          {filtered.length > limit && (
            <button
              className="btn secondary full"
              onClick={() => sl(limit + 15)}
            >
              Show more foods
            </button>
          )}
        </section>
        <div className="stack">
          <section className="card">
            <Head icon={NotebookPen} title="Your meals" />
            {slots.map((v) => (
              <div className="diary-slot" key={v}>
                <div className="spread">
                  <h3>{v}</h3>
                  <button
                    className="icon-btn"
                    aria-label={`Choose foods for ${v}`}
                    onClick={() => {
                      ss(v);
                      document
                        .querySelector<HTMLInputElement>(
                          '[aria-label="Search foods"]',
                        )
                        ?.focus();
                    }}
                  >
                    <Plus size={15} />
                  </button>
                </div>
                {entries.filter((e) => e.slot === v).length === 0 ? (
                  <p className="hint">Nothing logged yet.</p>
                ) : (
                  entries
                    .filter((e) => e.slot === v)
                    .map((e) => (
                      <div className="logged-food" key={e.id}>
                        <b>{e.name}</b>
                        <p>
                          {e.serving} · {fmt(e.kcal * e.qty)} kcal
                        </p>
                        <div className="spread">
                          <Stepper
                            step={0.5}
                            max={100}
                            label={e.name}
                            value={e.qty}
                            onChange={(q) =>
                              set((a) => ({
                                ...a,
                                entries:
                                  q === 0
                                    ? a.entries.filter((x) => x.id !== e.id)
                                    : a.entries.map((x) =>
                                        x.id === e.id ? { ...x, qty: q } : x,
                                      ),
                              }))
                            }
                          />
                          <button
                            className="icon-btn danger-text"
                            aria-label={`Delete ${e.name}`}
                            onClick={() =>
                              set((a) => ({
                                ...a,
                                entries: a.entries.filter((x) => x.id !== e.id),
                              }))
                            }
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            ))}
          </section>
          <section className="card">
            <Head
              icon={Scale}
              title="Morning weight"
              sub="Optional. A trend, not a judgement."
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const w = Number(weight);
                if (
                  weight !== "" &&
                  (!Number.isFinite(w) || w < 20 || w > 300)
                ) {
                  swe("Enter a weight between 20 and 300 kg.");
                  return;
                }
                set((a) => {
                  const weights = { ...a.weights };
                  if (weight === "") delete weights[date];
                  else weights[date] = w;
                  return { ...a, weights };
                });
                swe("");
                toast(weight ? "Weigh-in saved." : "Weigh-in removed.");
              }}
            >
              <label>
                Weight (kg)
                <input
                  type="number"
                  step="0.1"
                  min="20"
                  max="300"
                  placeholder="Optional weight"
                  value={weight}
                  onChange={(e) => sw(e.target.value)}
                />
              </label>
              {we && <p className="error">{we}</p>}
              <button className="btn secondary">Save weigh-in</button>
            </form>
          </section>
        </div>
      </div>
      <section className="card gap-card">
        <Head
          icon={Sparkles}
          title="Fill my gap"
          sub={`${fmt(remaining)} kcal remaining. Protein-rich servings that fit, with your filters applied.`}
        />
        <div className="gap-grid">
          {gap.map((f) => (
            <button key={f.id} onClick={() => add(f)}>
              <b>{f.name}</b>
              <span>{f.serving}</span>
              <small>
                {f.kcal} kcal · {f.protein} g protein
              </small>
              <span className="gap-add">
                <Plus size={13} />
                Add to {slot.toLowerCase()}
              </span>
            </button>
          ))}
        </div>
        {!gap.length && (
          <p>
            No matching servings fit the remaining calories. There’s no need to
            fill every gap.
          </p>
        )}
      </section>
    </>
  );
}
