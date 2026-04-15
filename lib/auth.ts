"use client";

import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

export interface UserProfile {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar: string | null;
  purchased_packs: string[];
  subscription_tier: "free" | "party_pass";
  subscription_ends_at: string | null;
  stripe_customer_id: string | null;
}

const empty: UserProfile = {
  id: "",
  email: null,
  display_name: null,
  avatar: null,
  purchased_packs: [],
  subscription_tier: "free",
  subscription_ends_at: null,
  stripe_customer_id: null,
};

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user: session?.user ?? null, loading };
}

export function useProfile() {
  const { session, loading: sessionLoading } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading) return;
    const sb = getSupabase();
    if (!sb || !session?.user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await sb
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();
      if (cancelled) return;
      setProfile((data as UserProfile) ?? { ...empty, id: session.user.id, email: session.user.email ?? null });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, sessionLoading]);

  // re-fetch on purchases table changes via realtime (simpler: poll on window focus)
  useEffect(() => {
    if (!session?.user) return;
    const sb = getSupabase();
    if (!sb) return;
    const refetch = async () => {
      const { data } = await sb
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();
      if (data) setProfile(data as UserProfile);
    };
    window.addEventListener("focus", refetch);
    return () => window.removeEventListener("focus", refetch);
  }, [session?.user?.id]);

  return { profile, loading: loading || sessionLoading };
}

export async function signInWithEmail(email: string, password: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase not configured");
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string
) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase not configured");
  const { error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName ?? email.split("@")[0] },
    },
  });
  if (error) throw error;
}

export async function signInWithGoogle(redirectTo?: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase not configured");
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectTo || (typeof window !== "undefined" ? window.location.origin : undefined),
    },
  });
  if (error) throw error;
}

export async function signOut() {
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function updateProfile(
  userId: string,
  patch: Partial<UserProfile>
): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("user_profiles").update(patch).eq("id", userId);
}
