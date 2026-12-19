import Link from "next/link";
import BrandMark from "./BrandMark";
import CartButton from "./CartButton";
import { navLinks } from "./nav-links";

export default function Header() {
  return (
    <header className="night-sky flex h-[4.5rem] items-center border-b-[3px] border-[#f6d36a]">
      <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between gap-3 px-6 sm:gap-6 sm:px-10">
        <BrandMark />
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <nav
            aria-label="Main"
            className="flex items-center gap-3 text-xs font-semibold text-[#ffe08a] sm:gap-5 sm:text-sm"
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
          <CartButton />
        </div>
      </div>
    </header>
  );
}
