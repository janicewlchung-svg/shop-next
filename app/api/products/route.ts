import { NextResponse } from "next/server";
import { products } from "../../lib/products";

export async function GET() {
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const price = Number(record.price);

  if (!name) {
    return NextResponse.json({ error: "Name cannot be blank" }, { status: 400 });
  }

  if (!Number.isFinite(price) || price <= 0) {
    return NextResponse.json(
      { error: "Price must be greater than 0" },
      { status: 400 },
    );
  }

  const product = {
    id: String(Date.now()),
    name,
    price: `HK$${price}`,
  };

  return NextResponse.json(product, { status: 201 });
}
