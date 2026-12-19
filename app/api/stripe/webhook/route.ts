import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { recordPaidTestOrder } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

const PAID_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured" },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature" },
      { status: 400 },
    );
  }

  const payload = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: "Invalid Stripe signature" },
      { status: 400 },
    );
  }

  if (event.livemode) {
    return NextResponse.json({ received: true, ignored: "live_mode" });
  }

  if (!PAID_EVENTS.has(event.type)) {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (!session.id) {
    return NextResponse.json(
      { error: "Checkout session is missing" },
      { status: 400 },
    );
  }

  try {
    const result = await recordPaidTestOrder(session.id);

    if (!result.recorded) {
      return NextResponse.json({
        received: true,
        recorded: false,
        reason: result.reason,
      });
    }

    return NextResponse.json({
      received: true,
      recorded: true,
      duplicate: result.duplicate,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not record this order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
