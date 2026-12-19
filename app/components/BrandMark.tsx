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
        className={`flex items-center justify-center rounded-full bg-white/5 text-[var(--moon)] ring-1 ring-white/10 ${
          isLarge ? "h-14 w-14" : "h-9 w-9"
        }`}
      >
        <MoonIcon className={isLarge ? "h-7 w-7" : "h-5 w-5"} />
      </span>
      <span
        className={`font-heading whitespace-nowrap tracking-tight ${
          compact ? "brand-wordmark " : ""
        }${
          isLarge
            ? "text-4xl font-semibold sm:text-6xl"
            : compact
              ? "hidden text-base font-semibold min-[420px]:inline sm:text-lg"
              : "text-base font-semibold sm:text-lg"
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
        className="inline-flex items-center gap-3 text-white"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="inline-flex items-center gap-3 text-white">{content}</div>
  );
}
