import Link from "next/link";
import BrandMark from "./BrandMark";
import { navLinks } from "./nav-links";

export default function Footer() {
  return (
    <footer className="night-sky mt-auto border-t-[3px] border-[#f6d36a]">
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-4 py-8 sm:px-10">
        <BrandMark href="/" />
        <nav
          aria-label="Footer"
          className="flex items-center gap-5 text-sm font-semibold text-[#ffe08a]"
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
        <p className="text-xs text-[#c9bddf]">Daily 08:00 – 18:00</p>
      </div>
    </footer>
  );
}
