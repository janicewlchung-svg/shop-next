import { NextResponse } from "next/server";
import { getStripe } from "../../../lib/stripe";
import { getRequestOrigin, toCheckoutLineItems } from "../../lib/checkout";

export async function POST(request: Request) {
  const stripe = getStripe();

  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured" },
      { status: 503 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const record =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  let lineItems;

  try {
    lineItems = toCheckoutLineItems(record.items);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Cart could not be checked out";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const origin = getRequestOrigin(request);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "hosted_page",
      line_items: lineItems,
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      integration_identifier: "hosted_web_0001",
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL" },
        { status: 502 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not start Stripe Checkout";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
