import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAdmin(email: string | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

export async function GET() {
  const sb = getSupabaseServer();
  const { data: { user } = { user: null } } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (!user || !isAdmin(user.email || undefined)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Service role not configured" }, { status: 500 });

  // run all queries in parallel
  const [revenueDaily, gamesDaily, packPop, purchaseByPack, userCount, totalRevenue] = await Promise.all([
    admin.from("v_revenue_daily").select("*").limit(30),
    admin.from("v_games_daily").select("*").limit(30),
    admin.from("v_pack_popularity").select("*"),
    admin.from("v_purchase_by_pack").select("*"),
    admin.from("user_profiles").select("id", { count: "exact", head: true }),
    admin.from("purchases").select("amount_cents").eq("status", "completed"),
  ]);

  const totalRevenueUsd =
    ((totalRevenue.data as any[]) || []).reduce((s, r) => s + (r.amount_cents || 0), 0) /
    100;

  return NextResponse.json({
    revenueDaily: revenueDaily.data || [],
    gamesDaily: gamesDaily.data || [],
    packPopularity: packPop.data || [],
    purchaseByPack: purchaseByPack.data || [],
    userCount: userCount.count || 0,
    totalRevenueUsd,
  });
}
