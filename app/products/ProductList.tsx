"use client";

import { FormEvent, useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import type { Product } from "../lib/products";

export default function ProductList() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch("/api/products")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        return response.json();
      })
      .then(setProducts);
  }, []);

  async function onAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: price === "" ? NaN : Number(price),
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "Could not add drink");
        return;
      }

      setProducts((current) => (current ? [...current, payload] : [payload]));
      setName("");
      setPrice("");
    } catch {
      setError("Could not add drink");
    } finally {
      setPending(false);
    }
  }

  if (!products) {
    return <p className="body-copy mt-10">Loading…</p>;
  }

  return (
    <div className="flex w-full flex-col">
      <form
        onSubmit={onAdd}
        className="surface-card mt-8 flex w-full flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-end sm:p-5"
      >
        <label className="flex flex-1 flex-col gap-1 text-sm text-[#c5c0b6]">
          Name
          <input
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="field"
            placeholder="Drink name"
          />
        </label>
        <label className="flex w-full flex-col gap-1 text-sm text-[#c5c0b6] sm:w-32">
          Price
          <input
            name="price"
            type="number"
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="field"
            placeholder="48"
          />
        </label>
        <button type="submit" className="btn w-full sm:w-auto" disabled={pending}>
          新增
        </button>
      </form>
      {error ? <p className="mt-3 text-sm text-[#ffb4b4]">{error}</p> : null}

      <ul className="product-grid">
        {products.map((product) => (
          <li key={product.id} className="h-full">
            <ProductCard product={product} priority={product.id === "1"} />
          </li>
        ))}
      </ul>
    </div>
  );
}
