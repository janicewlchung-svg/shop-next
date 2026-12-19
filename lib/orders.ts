import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";

export type OrderProduct = {
  id?: string;
  product: string;
  unit_price: number;
  quantity: number;
};

export type RecordedOrder = {
  buyer: string;
  checkout_id: string;
  products: OrderProduct[];
  unit_price: number | null;
  quantity: number | null;
  currency: string;
  total_amount: number;
  payment_status: string;
};

type CartSnapshotItem = {
  id: string;
  name: string;
  unitPrice: number;
  cups: number;
};

function asCartSnapshot(value: string | undefined): CartSnapshotItem[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") {
        return [];
      }

      const record = item as Record<string, unknown>;
      const id = typeof record.id === "string" ? record.id : "";
      const name = typeof record.name === "string" ? record.name.trim() : "";
      const unitPrice = Number(record.unitPrice);
      const cups = Math.floor(Number(record.cups));

      if (!name || !Number.isFinite(unitPrice) || cups < 1) {
        return [];
      }

      return [{ id, name, unitPrice, cups }];
    });
  } catch {
    return [];
  }
}

function buyerEmail(session: Stripe.Checkout.Session) {
  return (
    session.customer_details?.email?.trim() ||
    session.customer_email?.trim() ||
    session.metadata?.buyer_email?.trim() ||
    ""
  );
}

function cents(amount: number) {
  return Math.round(amount * 100);
}

function productsMatchCart(
  products: OrderProduct[],
  snapshot: CartSnapshotItem[],
) {
  if (snapshot.length === 0 || snapshot.length !== products.length) {
    return false;
  }

  const remaining = [...products];

  for (const item of snapshot) {
    const index = remaining.findIndex((product) => {
      const matchesId = Boolean(item.id) && product.id === item.id;
      const matchesName = product.product === item.name;
      return (
        (matchesId || matchesName) &&
        product.quantity === item.cups &&
        cents(product.unit_price) === cents(item.unitPrice)
      );
    });

    if (index === -1) {
      return false;
    }

    remaining.splice(index, 1);
  }

  return remaining.length === 0;
}

export async function recordPaidTestOrder(sessionId: string) {
  const stripe = getStripe();
  const admin = createAdminClient();

  if (!stripe) {
    throw new Error("Stripe is not configured");
  }

  if (!admin) {
    throw new Error("Order database is not configured");
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items.data.price.product"],
  });

  if (session.livemode) {
    return { recorded: false as const, reason: "Only test orders can be saved." };
  }

  if (session.payment_status !== "paid") {
    return { recorded: false as const, reason: "Payment is not complete." };
  }

  if ((session.currency ?? "").toLowerCase() !== "hkd") {
    return { recorded: false as const, reason: "Only HKD orders can be saved." };
  }

  const buyer = buyerEmail(session);
  const expectedBuyer = session.metadata?.buyer_email?.trim() ?? "";

  if (!buyer || !expectedBuyer) {
    return { recorded: false as const, reason: "Checkout is missing a buyer." };
  }

  if (buyer.toLowerCase() !== expectedBuyer.toLowerCase()) {
    return {
      recorded: false as const,
      reason: "Checkout buyer does not match the signed-in customer.",
    };
  }

  const lineItems = session.line_items?.data ?? [];
  if (lineItems.length === 0) {
    return { recorded: false as const, reason: "Checkout has no products." };
  }

  const products: OrderProduct[] = lineItems.map((item) => {
    const quantity = item.quantity ?? 0;
    const unitAmount = item.price?.unit_amount ?? 0;
    const productName =
      item.description?.trim() ||
      (typeof item.price?.product === "object" &&
      item.price.product &&
      "name" in item.price.product
        ? String(item.price.product.name)
        : "Item");
    const productId =
      typeof item.price?.product === "object" &&
      item.price.product &&
      "metadata" in item.price.product
        ? String(item.price.product.metadata?.product_id ?? "")
        : "";

    return {
      id: productId || undefined,
      product: productName,
      unit_price: unitAmount / 100,
      quantity,
    };
  });

  if (products.some((item) => item.quantity < 1 || item.unit_price < 0)) {
    return {
      recorded: false as const,
      reason: "Checkout products or quantities are invalid.",
    };
  }

  const snapshot = asCartSnapshot(session.metadata?.cart_json);
  if (!productsMatchCart(products, snapshot)) {
    return {
      recorded: false as const,
      reason: "Checkout products or quantities do not match the cart.",
    };
  }

  const amountTotal = session.amount_total ?? 0;
  const computedTotal = products.reduce(
    (sum, item) => sum + cents(item.unit_price) * item.quantity,
    0,
  );

  if (amountTotal !== computedTotal) {
    return {
      recorded: false as const,
      reason: "Checkout HKD total does not match the products.",
    };
  }

  const quantity = products.reduce((sum, item) => sum + item.quantity, 0);
  const unitPrice = products.length === 1 ? products[0].unit_price : null;

  const row = {
    buyer,
    checkout_id: session.id,
    products,
    unit_price: unitPrice,
    quantity,
    currency: "hkd",
    total_amount: amountTotal / 100,
    payment_status: "paid",
  };

  const inserted = await admin.from("lesson28_orders").insert(row);

  if (inserted.error) {
    if (inserted.error.code === "23505") {
      const existing = await getRecordedOrder(session.id);
      return existing
        ? { recorded: true as const, duplicate: true as const, order: existing }
        : { recorded: false as const, reason: "Order could not be confirmed." };
    }

    throw new Error(inserted.error.message);
  }

  return { recorded: true as const, duplicate: false as const, order: row };
}

export async function getRecordedOrder(checkoutId: string) {
  const admin = createAdminClient();

  if (!admin) {
    return null;
  }

  const { data, error } = await admin
    .from("lesson28_orders")
    .select(
      "buyer, checkout_id, products, unit_price, quantity, currency, total_amount, payment_status",
    )
    .eq("checkout_id", checkoutId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as RecordedOrder;
}
