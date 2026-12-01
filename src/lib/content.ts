import input from "../data/content.json";
import type { Food } from "./core";
export type PlanDay = {
  kcal: number;
  protein: number;
  meals: [string, [string, number][]][];
};
export const content = input as unknown as {
  foods: Record<string, [string, string, number, number]>;
  flex: Record<string, [number, number]>;
  plans: Record<string, PlanDay[]>;
  groceries: Record<string, [string, number, string][]>;
  cravings: { name: string; calories: number; group: string }[];
  swaps: [string, string][];
};
const aliases: Record<string, string[]> = {
  rice: ["chawal", "bhaat"],
  roti: ["chapati", "phulka"],
  curd: ["dahi", "yoghurt", "yogurt"],
  dal: ["daal", "lentils"],
  rajma: ["chole", "kidney beans"],
  milk: ["doodh"],
  paneer: ["cottage cheese"],
  peanut: ["moongphali"],
  banana: ["kela"],
  chana_r: ["bhuna chana"],
  sabzi: ["sabji", "vegetables"],
  soya: ["soy chunks", "soyabean"],
};
export const planFoods: Food[] = Object.entries(content.foods).map(
  ([id, [name, serving, kcal, protein]]) => ({
    id,
    name,
    serving,
    kcal,
    protein,
    aliases: aliases[id] ?? [],
    grams: Number(serving.match(/(\d+)\s*(?:g|ml)/)?.[1]) || null,
    category: ["milk", "paneer", "curd"].includes(id)
      ? "Dairy"
      : ["banana", "fruit"].includes(id)
        ? "Fruit"
        : ["dal", "rajma", "soya", "chana_r", "sattu", "sprouts"].includes(id)
          ? "Pulses & protein"
          : ["salad", "sabzi"].includes(id)
            ? "Vegetables"
            : "Grains & staples",
    veg: "Veg",
    kettle: ![
      "roti",
      "rice",
      "dal",
      "rajma",
      "sabzi",
      "idli",
      "sprouts",
    ].includes(id),
    tier:
      id === "paneer"
        ? "Premium"
        : ["soya", "dal", "rajma", "chana_r", "sattu", "peanut"].includes(id)
          ? "Best value"
          : "Good value",
    source: "Ebook serving",
  }),
);
export const cravingFoods: Food[] = content.cravings.map((c, i) => ({
  id: `craving-${i}`,
  name: c.name,
  aliases: c.name.includes("biryani") ? ["biryani"] : [],
  serving: "1 listed serving",
  grams: null,
  kcal: c.calories,
  protein: null,
  category: c.group,
  veg: c.name.includes("chicken meal")
    ? "Non-veg"
    : ["Cola 330 ml", "Large fries", "Samosa", "Gulab jamun"].includes(c.name)
      ? "Veg"
      : "Varies",
  kettle: false,
  tier: "Not rated",
  source: "Ebook flex estimate",
}));
