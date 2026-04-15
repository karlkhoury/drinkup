"use client";

import { getSupabase } from "./supabase";
import { getDeviceId } from "./device";

// Lightweight analytics: fire-and-forget inserts into analytics_events.
// Adds zero runtime cost when Supabase isn't configured.
export function track(name: string, props: Record<string, any> = {}) {
  const sb = getSupabase();
  if (!sb) return;
  (async () => {
    try {
      const { data: session } = await sb.auth.getSession();
      await sb.from("analytics_events").insert({
        name,
        user_id: session?.session?.user?.id ?? null,
        device_id: getDeviceId(),
        props,
      });
    } catch {}
  })();
}
