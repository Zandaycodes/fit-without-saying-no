// Read-only publishing fallback for hosts provisioned with a public key only.
// The public SELECT policy allows book metadata; no planner records are stored.
import { createClient } from "@supabase/supabase-js";
export default createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  },
);
