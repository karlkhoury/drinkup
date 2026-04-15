import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Stripe requires the raw body for signature verification.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json(
      { error: "Stripe webhook not configured" },
      { status: 500 }
    );
  }

  const sig = req.headers.get("stripe-signature");
  const buf = await req.arrayBuffer();
  const raw = Buffer.from(buf);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig || "", secret);
  } catch (err: any) {
    console.error("[stripe webhook] bad signature:", err.message);
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    console.error("[stripe webhook] supabase admin not configured");
    return NextResponse.json({ received: true }, { status: 200 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        const userId = s.metadata?.supabase_user_id;
        const slug = s.metadata?.pack_slug;
        if (!userId || !slug) break;

        // Record the purchase
        await admin.from("purchases").insert({
          user_id: userId,
          pack_slug: slug,
          amount_cents: s.amount_total ?? 0,
          currency: s.currency ?? "usd",
          stripe_session_id: s.id,
          stripe_customer_id: typeof s.customer === "string" ? s.customer : s.customer?.id ?? null,
          kind: s.mode === "subscription" ? "subscription" : "one_time",
          status: "completed",
        });

        if (slug === "party_pass" || s.mode === "subscription") {
          // Fetch subscription to get period end
          const subId = typeof s.subscription === "string" ? s.subscription : s.subscription?.id;
          let endsAt: string | null = null;
          if (subId) {
            const sub = await stripe.subscriptions.retrieve(subId);
            endsAt = new Date(((sub as any).current_period_end ?? 0) * 1000).toISOString();
          }
          await admin
            .from("user_profiles")
            .update({
              subscription_tier: "party_pass",
              subscription_ends_at: endsAt,
            })
            .eq("id", userId);
        } else {
          // One-time pack purchase: append to purchased_packs array
          const { data: prof } = await admin
            .from("user_profiles")
            .select("purchased_packs")
            .eq("id", userId)
            .maybeSingle();
          const current: string[] = ((prof as any)?.purchased_packs as string[]) || [];
          if (!current.includes(slug)) {
            await admin
              .from("user_profiles")
              .update({ purchased_packs: [...current, slug] })
              .eq("id", userId);
          }
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
        const { data: prof } = await admin
          .from("user_profiles")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .maybeSingle();
        if (!prof) break;
        const endsAt = new Date(((sub as any).current_period_end ?? 0) * 1000).toISOString();
        const active = sub.status === "active" || sub.status === "trialing";
        await admin
          .from("user_profiles")
          .update({
            subscription_tier: active ? "party_pass" : "free",
            subscription_ends_at: active ? endsAt : null,
          })
          .eq("id", (prof as any).id);
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
        await admin
          .from("user_profiles")
          .update({ subscription_tier: "free", subscription_ends_at: null })
          .eq("stripe_customer_id", customerId);
        break;
      }

      default:
        // ignore
        break;
    }
  } catch (err: any) {
    console.error("[stripe webhook] handler error:", err.message);
    return NextResponse.json({ received: true, error: err.message }, { status: 200 });
  }

  return NextResponse.json({ received: true });
}
