import { getProduct } from "./products";
import { parsePrice } from "./price";

export type CheckoutCartItem = {
  id: string;
  name: string;
  unitPrice: number;
  cups: number;
};

export type CheckoutLineItem = {
  quantity: number;
  price_data: {
    currency: "hkd";
    unit_amount: number;
    product_data: {
      name: string;
    };
  };
};

const MAX_CUPS = 99;
const MAX_CUSTOM_PRICE = 9999;

export function toCheckoutLineItems(items: unknown): CheckoutLineItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Cart is empty");
  }

  return items.map((item, index) => {
    const record =
      item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    const id = typeof record.id === "string" ? record.id.trim() : "";
    const cups = Math.floor(Number(record.cups));

    if (!id) {
      throw new Error(`Cart item ${index + 1} is missing an id`);
    }

    if (!Number.isFinite(cups) || cups < 1 || cups > MAX_CUPS) {
      throw new Error(`Cart item ${index + 1} has an invalid quantity`);
    }

    const catalogProduct = getProduct(id);
    const name = catalogProduct
      ? catalogProduct.name
      : typeof record.name === "string"
        ? record.name.trim()
        : "";
    const unitPrice = catalogProduct
      ? parsePrice(catalogProduct.price)
      : Number(record.unitPrice);

    if (!name) {
      throw new Error(`Cart item ${index + 1} is missing a name`);
    }

    if (
      !Number.isFinite(unitPrice) ||
      unitPrice <= 0 ||
      unitPrice > MAX_CUSTOM_PRICE
    ) {
      throw new Error(`Cart item ${index + 1} has an invalid price`);
    }

    return {
      quantity: cups,
      price_data: {
        currency: "hkd",
        unit_amount: Math.round(unitPrice * 100),
        product_data: { name },
      },
    };
  });
}

export function getRequestOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin) {
    return origin;
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";

  if (!host) {
    return "http://localhost:3000";
  }

  return `${proto}://${host}`;
}
