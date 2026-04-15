import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { RecapClient } from "./RecapClient";

interface Props {
  params: { id: string };
}

async function loadRecap(shortId: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await sb
    .from("game_recaps")
    .select("*")
    .eq("short_id", shortId.toUpperCase())
    .maybeSingle();
  return data as any;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await loadRecap(params.id);
  if (!r) {
    return {
      title: "DrinkUp · Recap not found",
    };
  }
  const title = r.mvp_name
    ? `${r.mvp_name} won · DrinkUp recap`
    : "DrinkUp recap";
  const desc = `${r.players?.length || 0} players · ${r.rounds_played} rounds. See the full recap.`;
  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
    },
  };
}

export default async function RecapPage({ params }: Props) {
  const recap = await loadRecap(params.id);
  if (!recap) notFound();
  return <RecapClient recap={recap} />;
}
