import test from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  defaults,
  round10,
  rankFood,
  csvDecode,
  csvEncode,
  trend,
  validState,
  mergeBackup,
} from "../src/lib/core.ts";
test("book example", () => {
  const n = calculate(defaults().profile);
  assert.equal(n.maintenance, 2176);
  assert.equal(round10(n.goal), 2180);
  assert.equal(round10(n.onPlan), 1850);
  assert.equal(round10(n.flex), 1140);
  assert.equal(Math.round(n.protein), 122);
  assert.equal(n.closest, 1800);
});
test("paths, goal weight and range", () => {
  const p = defaults().profile;
  const r = calculate({ ...p, path: "Reducer", goalWeight: 60 });
  assert.equal(r.goal, 1776);
  assert.equal(r.protein, 108);
  assert.equal(r.low, 96);
  assert.equal(r.high, 120);
  assert.equal(calculate({ ...p, path: "Builder" }).goal, 2576);
  assert.equal(calculate({ ...p, path: "Reducer" }).protein, 68 * 1.8);
});
test("search ranks exact, prefix, contains, fuzzy; supports aliases", () => {
  const f = { name: "Cooked rice", aliases: ["chawal"] };
  assert.equal(rankFood(f, " CHAWAL "), 4);
  assert.equal(rankFood(f, "chaw"), 3);
  assert.equal(rankFood(f, "rice"), 2);
  assert.equal(rankFood(f, "chawel"), 1);
  assert.equal(rankFood(f, "pizza"), 0);
});
test("CSV round trip preserves commas quotes newlines and Unicode", () => {
  const rows = [
    ["date", "food", "kcal"],
    ["2026-12-01", "Dahi, “home”", "70"],
    ["x", 'a "quote"\nand ½ roti', ""],
  ];
  assert.deepEqual(csvDecode(csvEncode(rows)), rows);
});
test("weekly inclusive boundaries and noise", () => {
  assert.match(trend("Balanced", 0.30000000001, 2), /On target/);
  assert.match(trend("Reducer", -0.8, 2), /On target/);
  assert.match(trend("Builder", 0.35, 2), /On target/);
  assert.match(trend("Balanced", 0.4, 0), /noise/);
  assert.match(trend("Reducer", 0.2, 2), /removing/);
  assert.match(trend("Builder", -0.2, 2), /adding/);
});
test("backup handling rejects unsafe shapes and preserves safety", () => {
  assert.ok(validState(defaults()));
  assert.equal(validState({ version: 1 }), false);
  const s = defaults();
  s.profile.safety = true;
  assert.equal(mergeBackup(s, defaults()).profile.safety, true);
  assert.equal(validState({ ...s, entries: [{ id: "bad" }] }), false);
});
