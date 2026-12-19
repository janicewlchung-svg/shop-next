import Link from "next/link";
import AuthMenu from "./AuthMenu";
import BrandMark from "./BrandMark";
import CartButton from "./CartButton";
import { navLinks } from "./nav-links";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center border-b border-white/10 bg-[#2a3348]/78 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:flex-nowrap sm:gap-4 sm:px-8">
        <div className="shrink-0">
          <BrandMark compact />
        </div>
        <nav
          aria-label="Main"
          className="order-last flex w-full items-center gap-2 whitespace-nowrap text-[11px] font-medium text-[#d8d3c8] min-[420px]:text-sm sm:order-none sm:ml-auto sm:w-auto sm:gap-5"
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
        <div className="ml-auto flex items-center gap-2 sm:ml-0 sm:gap-3">
          <AuthMenu />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
