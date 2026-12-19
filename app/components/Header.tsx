import Link from "next/link";
import BrandMark from "./BrandMark";
import CartButton from "./CartButton";
import { navLinks } from "./nav-links";

export default function Header() {
  return (
    <header className="night-sky flex min-h-[4.5rem] items-center border-b-[3px] border-[#f6d36a]">
      <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-10">
        <BrandMark compact />
        <div className="flex min-w-0 items-center gap-2 sm:gap-5">
          <nav
            aria-label="Main"
            className="flex items-center gap-2 text-[11px] font-semibold text-[#ffe08a] min-[420px]:gap-3 min-[420px]:text-xs sm:gap-5 sm:text-sm"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap py-2 transition-colors hover:text-white"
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
