"use client";

import type { ReactNode } from "react";
import CartPanel from "./CartPanel";

export default function ShopShell({ children }: { children: ReactNode }) {
  return (
    <div className="night-sky flex min-h-full flex-1 text-[#f6f1e4]">
      <div className="shop-main flex min-w-0 flex-1 flex-col overflow-x-hidden">
        {children}
      </div>
      <CartPanel />
    </div>
  );
}
