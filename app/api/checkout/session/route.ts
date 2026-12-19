import { NextResponse } from "next/server";
import { getRecordedOrder, recordPaidTestOrder } from "@/lib/orders";
import { getStripe } from "../../../../lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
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
      { error: "Please log in to view this order" },
      { status: 401 },
    );
  }

  const sessionId = new URL(request.url).searchParams.get("session_id")?.trim();

  if (!sessionId) {
    return NextResponse.json(
      { error: "Missing checkout session" },
      { status: 400 },
    );
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const buyer =
      session.customer_details?.email?.trim() ||
      session.customer_email?.trim() ||
      session.metadata?.buyer_email?.trim() ||
      "";

    if (!buyer || buyer.toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json(
        { error: "This order can only be viewed by the buyer" },
        { status: 403 },
      );
    }

    if (session.livemode) {
      return NextResponse.json(
        { error: "Only test orders can be shown" },
        { status: 400 },
      );
    }

    if (session.payment_status !== "paid") {
      return NextResponse.json({
        confirmed: false,
        paymentStatus: session.payment_status,
        message: "Payment is not complete yet.",
      });
    }

    let order = await getRecordedOrder(session.id);

    if (!order) {
      const recorded = await recordPaidTestOrder(session.id);
      order = recorded.recorded ? recorded.order : await getRecordedOrder(session.id);
    }

    if (!order) {
      return NextResponse.json({
        confirmed: false,
        paymentStatus: "paid",
        message: "Waiting for Stripe to confirm this payment.",
      });
    }

    if (order.buyer.toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json(
        { error: "This order can only be viewed by the buyer" },
        { status: 403 },
      );
    }

    return NextResponse.json({
      confirmed: true,
      buyer: order.buyer,
      checkoutId: order.checkout_id,
      products: order.products,
      quantity: order.quantity,
      currency: order.currency,
      totalAmount: order.total_amount,
      paymentStatus: order.payment_status,
    });
  } catch {
    return NextResponse.json(
      { error: "Checkout session was not found" },
      { status: 404 },
    );
  }
}
