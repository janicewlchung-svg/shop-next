import Link from "next/link";
import { SITE_NAME } from "../lib/site";
import MoonIcon from "./MoonIcon";

export default function BrandMark({
  href = "/",
  size = "md",
  compact = false,
}: {
  href?: string;
  size?: "md" | "lg";
  compact?: boolean;
}) {
  const isLarge = size === "lg";
  const content = (
    <>
      <span
        className={`flex items-center justify-center rounded-full border-[3px] border-[#f6d36a] bg-[#2a2450] text-[#ffe08a] shadow-[3px_3px_0_#f6d36a] ${
          isLarge ? "h-16 w-16" : "h-10 w-10"
        }`}
      >
        <MoonIcon className={isLarge ? "h-9 w-9" : "h-6 w-6"} />
      </span>
      <span
        className={`font-heading tracking-wide ${
          isLarge
            ? "text-3xl sm:text-6xl"
            : compact
              ? "hidden text-base min-[420px]:inline sm:text-lg"
              : "text-base sm:text-lg"
        }`}
      >
        {SITE_NAME}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={SITE_NAME}
        className="inline-flex items-center gap-3 text-[#ffe08a]"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="inline-flex items-center gap-3 text-[#ffe08a]">{content}</div>
  );
}
