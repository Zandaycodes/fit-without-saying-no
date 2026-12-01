// Publisher utility; not required by the static build, never bundled into the app.
import { createClient } from "@supabase/supabase-js";
import { mkdir, writeFile } from "node:fs/promises";
const client = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
const { data, error } = await client
  .from("planner_edition")
  .select("id,author,subtitle,kettle_tip")
  .eq("id", 1)
  .single();
if (error) throw error;
await mkdir("public/api", { recursive: true });
await writeFile("public/api/edition.json", JSON.stringify(data, null, 2));
console.log("Published public edition metadata. No personal data collected.");
