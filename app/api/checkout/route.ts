import { NextResponse } from "next/server";
import { getStripe, priceIdFor, hasStripe } from "@/lib/stripe";
import { getSupabaseServer } from "@/lib/supabaseServer";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { getPack, type PackSlug } from "@/data/packs";

export async function POST(req: Request) {
  if (!hasStripe()) {
    return NextResponse.json(
      { error: "Stripe is not configured. Set STRIPE_SECRET_KEY." },
      { status: 500 }
    );
  }

  const stripe = getStripe()!;
  const body = await req.json().catch(() => ({}));
  const slug = body.slug as PackSlug | undefined;
  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const pack = getPack(slug);
  if (!pack) {
    return NextResponse.json({ error: "Unknown pack" }, { status: 404 });
  }

  const priceId = priceIdFor(slug);
  if (!priceId) {
    return NextResponse.json(
      {
        error: `Price id not configured. Set ${pack.stripePriceEnvKey} in .env.local (create a Product + Price in Stripe first).`,
      },
      { status: 500 }
    );
  }

  const sb = getSupabaseServer();
  const { data: { user } = { user: null } } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  // Look up or create a stripe customer tied to this user
  const admin = getSupabaseAdmin();
  let customerId: string | null = null;
  if (admin) {
    const { data: prof } = await admin
      .from("user_profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .maybeSingle();
    customerId = (prof as any)?.stripe_customer_id ?? null;
  }

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email || undefined,
      metadata: { supabase_user_id: user.id },
    });
    customerId = customer.id;
    if (admin) {
      await admin
        .from("user_profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }
  }

  const origin =
    req.headers.get("origin") ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: pack.isSubscription ? "subscription" : "payment",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/store/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/store?cancelled=1`,
    metadata: {
      pack_slug: slug,
      supabase_user_id: user.id,
    },
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url });
}
