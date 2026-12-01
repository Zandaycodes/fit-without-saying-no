export type Path = "Balanced" | "Reducer" | "Builder";
export type Slot = "Breakfast" | "Lunch" | "Snack" | "Dinner" | "Before bed";
export const slots: Slot[] = [
  "Breakfast",
  "Lunch",
  "Snack",
  "Dinner",
  "Before bed",
];
export type Food = {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  serving: string;
  grams: number | null;
  kcal: number;
  protein: number | null;
  veg: "Veg" | "Egg" | "Non-veg" | "Varies";
  kettle: boolean;
  tier: string;
  source?: string;
};
export type Entry = {
  id: string;
  date: string;
  slot: Slot;
  foodId: string;
  name: string;
  serving: string;
  kcal: number;
  protein: number | null;
  qty: number;
};
export type Profile = {
  age: number;
  weight: number;
  path: Path;
  goalWeight: number;
  activity: number;
  safety: boolean;
};
export type State = {
  version: 1;
  profile: Profile;
  edited: boolean;
  notice: boolean;
  theme: "system" | "light" | "dark";
  level: number;
  day: number;
  checks: Record<string, boolean>;
  gym: string;
  duration: number;
  flexSize: number | null;
  picks: Record<string, number>;
  entries: Entry[];
  weights: Record<string, number>;
  custom: Food[];
  weekly: {
    mode: "manual" | "diary";
    last: string;
    now: string;
    weeks: number;
  };
};
export const defaults = (): State => ({
  version: 1,
  profile: {
    age: 22,
    weight: 68,
    path: "Balanced",
    goalWeight: 0,
    activity: 32,
    safety: false,
  },
  edited: false,
  notice: true,
  theme: "system",
  level: 1800,
  day: 0,
  checks: {},
  gym: "18:00",
  duration: 60,
  flexSize: null,
  picks: {},
  entries: [],
  weights: {},
  custom: [],
  weekly: { mode: "diary", last: "", now: "", weeks: 0 },
});
export const round10 = (x: number) => Math.round(x / 10) * 10;
export const fmt = (x: number) => Math.round(x).toLocaleString("en-IN");
export function calculate(p: Profile) {
  const maintenance = p.weight * p.activity;
  const goal =
    maintenance +
    (p.path === "Reducer" ? -400 : p.path === "Builder" ? 400 : 0);
  const onPlan = goal * 0.85;
  const pw = p.path === "Reducer" && p.goalWeight > 0 ? p.goalWeight : p.weight;
  const closest = [1800, 2200, 2600].reduce((a, b) =>
    Math.abs(a - onPlan) <= Math.abs(b - onPlan) ? a : b,
  );
  return {
    maintenance,
    goal,
    onPlan,
    flex: (goal * 7 * 0.15) / 2,
    protein: pw * 1.8,
    low: pw * 1.6,
    high: pw * 2,
    closest,
  };
}
export const localDate = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const prettyDate = (s: string) =>
  new Date(s + "T12:00:00").toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
export const id = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const totals = (entries: Entry[]) =>
  entries.reduce(
    (a, e) => ({
      kcal: a.kcal + e.qty * e.kcal,
      protein: a.protein + e.qty * (e.protein ?? 0),
      unknown: a.unknown || e.protein === null,
    }),
    { kcal: 0, protein: 0, unknown: false },
  );
export const normalized = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length];
}
export function rankFood(f: Pick<Food, "name" | "aliases">, query: string) {
  const q = normalized(query);
  if (!q) return 1;
  const names = [f.name, ...f.aliases].map(normalized);
  if (names.includes(q)) return 4;
  if (names.some((n) => n.startsWith(q))) return 3;
  if (names.some((n) => n.includes(q))) return 2;
  if (
    q.length >= 3 &&
    names.some((n) =>
      n
        .split(" ")
        .some(
          (w) =>
            Math.abs(w.length - q.length) <= 2 &&
            distance(w, q) <= (q.length > 5 ? 2 : 1),
        ),
    )
  )
    return 1;
  return 0;
}
export const csvEncode = (rows: (string | number)[][]) =>
  rows
    .map((row) =>
      row.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(","),
    )
    .join("\r\n");
export function csvDecode(text: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (quoted) throw Error("Incomplete quoted cell");
  row.push(field);
  rows.push(row);
  return rows;
}
export const average = (ns: number[]) =>
  ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : null;
export function trend(path: Path, change: number, weeks: number) {
  const [low, high] =
    path === "Reducer"
      ? [-0.8, -0.2]
      : path === "Builder"
        ? [0.1, 0.35]
        : [-0.3, 0.3];
  const d = Math.round(change * 1000) / 1000;
  if (d >= low && d <= high) return `On target for a ${path}. Change nothing.`;
  if (weeks < 2) return "One week is noise. Keep the plan for another week.";
  return `Try ${d > high ? "removing 100–150 calories a day, such as one roti or a fruit" : "adding 100–150 calories a day, such as a glass of milk or a roti"}. Check again after two weeks.`;
}
export function validState(x: unknown): x is State {
  if (!x || typeof x !== "object") return false;
  const s = x as State;
  const n = (v: unknown, l: number, h: number) =>
    typeof v === "number" && Number.isFinite(v) && v >= l && v <= h;
  const str = (v: unknown, max: number) =>
    typeof v === "string" && v.length <= max;
  const date = (v: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
  const map = (v: unknown) =>
    v !== null && typeof v === "object" && !Array.isArray(v);
  const p = s.profile;
  try {
    return (
      s.version === 1 &&
      !!p &&
      n(p.age, 0, 120) &&
      n(p.weight, 0, 300) &&
      n(p.goalWeight, 0, 300) &&
      ["Balanced", "Reducer", "Builder"].includes(p.path) &&
      [29, 32, 34.5].includes(p.activity) &&
      typeof p.safety === "boolean" &&
      typeof s.edited === "boolean" &&
      typeof s.notice === "boolean" &&
      ["system", "light", "dark"].includes(s.theme) &&
      [1800, 2200, 2600].includes(s.level) &&
      Number.isInteger(s.day) &&
      n(s.day, 0, 6) &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(s.gym) &&
      n(s.duration, 0, 240) &&
      (s.flexSize === null || n(s.flexSize, 0, 5000)) &&
      map(s.checks) &&
      Object.values(s.checks).every((v) => typeof v === "boolean") &&
      map(s.picks) &&
      Object.values(s.picks).every((v) => n(v, 0, 50) && Number.isInteger(v)) &&
      map(s.weights) &&
      Object.entries(s.weights).every(([k, v]) => date(k) && n(v, 20, 300)) &&
      Array.isArray(s.entries) &&
      s.entries.length < 50000 &&
      s.entries.every(
        (e) =>
          str(e.id, 100) &&
          str(e.foodId, 150) &&
          date(e.date) &&
          slots.includes(e.slot) &&
          str(e.name, 160) &&
          str(e.serving, 100) &&
          n(e.qty, 0.5, 100) &&
          (e.qty * 2) % 1 === 0 &&
          n(e.kcal, 0, 5000) &&
          (e.protein === null || n(e.protein, 0, 300)),
      ) &&
      Array.isArray(s.custom) &&
      s.custom.length < 3000 &&
      s.custom.every(
        (f) =>
          str(f.id, 100) &&
          f.id.startsWith("own-") &&
          str(f.name, 40) &&
          f.name.length >= 2 &&
          str(f.serving, 80) &&
          n(f.kcal, 0, 2000) &&
          n(f.protein, 0, 200) &&
          str(f.category, 60) &&
          Array.isArray(f.aliases) &&
          f.aliases.every((a) => str(a, 80)) &&
          ["Veg", "Egg", "Non-veg"].includes(f.veg) &&
          typeof f.kettle === "boolean" &&
          str(f.tier, 40),
      ) &&
      ["diary", "manual"].includes(s.weekly.mode) &&
      str(s.weekly.now, 500) &&
      str(s.weekly.last, 500) &&
      [0, 1, 2].includes(s.weekly.weeks)
    );
  } catch {
    return false;
  }
}
export function mergeBackup(current: State, incoming: State): State {
  const merge = <T extends { id: string }>(a: T[], b: T[]) =>
    Array.from(new Map([...a, ...b].map((r) => [r.id, r])).values());
  return {
    ...incoming,
    profile: {
      ...incoming.profile,
      safety: current.profile.safety || incoming.profile.safety,
      age:
        current.profile.age < 18 ? current.profile.age : incoming.profile.age,
    },
    entries: merge(current.entries, incoming.entries),
    custom: merge(current.custom, incoming.custom),
    weights: { ...current.weights, ...incoming.weights },
    checks: { ...current.checks, ...incoming.checks },
  };
}
