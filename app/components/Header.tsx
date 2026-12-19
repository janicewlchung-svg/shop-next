import Link from "next/link";
import AuthMenu from "./AuthMenu";
import BrandMark from "./BrandMark";
import CartButton from "./CartButton";
import { navLinks } from "./nav-links";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-white/8 bg-[#090b12]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <div className="shrink-0">
          <BrandMark compact />
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <nav
            aria-label="Main"
            className="flex items-center gap-2 whitespace-nowrap text-[11px] font-medium text-[#d8d3c8] min-[420px]:text-sm sm:gap-5"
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
          <AuthMenu />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
