import { supabase } from "@/lib/supabase";

export interface LeadPayload {
  name: string;
  phone: string;
  service?: string;
  details?: string;
  source?: string;
}

export async function submitLead(payload: LeadPayload): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase.from("leads").insert([
      {
        name: payload.name.trim(),
        phone: payload.phone.trim(),
        service: payload.service?.trim() || "GENERAL INQUIRY",
        details: payload.details?.trim() || "",
        source: payload.source || "website",
        status: "new",
      },
    ]);

    if (error) {
      console.error("Supabase lead insert error:", error);
      return { ok: false, error: error.message };
    }

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("submitLead failed:", err);
    return { ok: false, error: message };
  }
}
