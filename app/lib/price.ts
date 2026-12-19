export function parsePrice(price: string): number {
  const amount = Number(String(price).replace(/[^\d.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

export function formatPrice(amount: number): string {
  return `HK$${amount}`;
}
