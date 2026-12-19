import { NextResponse } from "next/server";
import { getStripe } from "../../../lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { getRequestOrigin, toCheckoutLineItems } from "../../lib/checkout";

export async function POST(request: Request) {
  const stripe = getStripe();

  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe is not configured" },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      { error: "Please log in before checkout" },
      { status: 401 },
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
  const cartSnapshot = Array.isArray(record.items)
    ? record.items.map((item) => {
        const source =
          item && typeof item === "object"
            ? (item as Record<string, unknown>)
            : {};
        return {
          id: typeof source.id === "string" ? source.id : "",
          name: typeof source.name === "string" ? source.name : "",
          unitPrice: Number(source.unitPrice),
          cups: Math.floor(Number(source.cups)),
        };
      })
    : [];

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "hosted_page",
      customer_email: user.email,
      client_reference_id: user.id,
      line_items: lineItems.map((item, index) => {
        const source =
          Array.isArray(record.items) &&
          record.items[index] &&
          typeof record.items[index] === "object"
            ? (record.items[index] as Record<string, unknown>)
            : {};
        const productId = typeof source.id === "string" ? source.id : "";

        return {
          ...item,
          price_data: {
            ...item.price_data,
            product_data: {
              ...item.price_data.product_data,
              metadata: productId ? { product_id: productId } : undefined,
            },
          },
        };
      }),
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      metadata: {
        buyer_email: user.email,
        cart_json: JSON.stringify(cartSnapshot),
      },
      integration_identifier: "hosted_web_k3n8p2qa",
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
