import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <main className="page-shell">
      <h1 className="page-title">About Us</h1>
    </main>
  );
}
