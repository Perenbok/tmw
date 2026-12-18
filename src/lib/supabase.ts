import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cltudbayjnmgakncnaqx.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_gYYIsCF191rXcFZL1i1fMw_TIkpa-CJ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
