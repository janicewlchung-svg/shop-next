import Link from "next/link";
import BrandMark from "./BrandMark";
import { navLinks } from "./nav-links";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#273044]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <BrandMark href="/" />
        <nav
          aria-label="Footer"
          className="flex items-center gap-5 text-sm font-medium text-[#d8d3c8]"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
