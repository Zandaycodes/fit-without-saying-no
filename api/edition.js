// Reuse the provisioned resilient client when a publishing credential exists.
// A read-only deployment needs just the public SELECT policy, not elevated access.
const database = process.env.SUPABASE_SERVICE_ROLE_KEY
  ? import("./db-client.js")
  : import("../server/public-edition-reader.js");
// Public publishing metadata only. No personal planner data reaches this function.
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(204).end();
  try {
    const { default: supabase } = await database;
    if (req.method === "GET") {
      const { data, error } = await supabase
        .from("planner_edition")
        .select("id,author,subtitle,kettle_tip")
        .eq("id", 1)
        .single();
      if (error) throw error;
      res.setHeader(
        "Cache-Control",
        "public, max-age=3600, stale-while-revalidate=86400",
      );
      return res.status(200).json(data);
    }
    if (req.method === "PUT") {
      if (
        !process.env.SUPABASE_SERVICE_ROLE_KEY ||
        req.headers.authorization !==
          `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
      )
        return res.status(401).json({ error: "Publisher access required" });
      const { author, subtitle, kettle_tip } = req.body;
      if (
        ![author, subtitle, kettle_tip].every(
          (v) => typeof v === "string" && v.length > 0 && v.length <= 500,
        )
      )
        return res.status(400).json({ error: "Invalid edition" });
      const { data, error } = await supabase
        .from("planner_edition")
        .update({ author, subtitle, kettle_tip })
        .eq("id", 1)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch {
    return res.status(503).json({
      error: "Edition unavailable. The offline copy is still available.",
    });
  }
}
