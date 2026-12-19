import Image from "next/image";
import { SITE_STORY, SITE_TAGLINE } from "./lib/site";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative min-h-[72vh] overflow-hidden">
        <Image
          src="/illustrations/moon-cafe-night-photo.jpg"
          alt="Moon Cafe at night, with warm windows and coffee under the moon"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090b12] via-[#090b12]/25 to-black/10" />
        <div className="relative mx-auto flex min-h-[72vh] w-full max-w-6xl flex-col justify-end px-4 pb-12 pt-24 sm:px-8 sm:pb-16">
          <p className="text-xs font-medium tracking-[0.28em] text-[var(--moon)]">
            NIGHT CAFE
          </p>
          <h1 className="font-heading mt-4 max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-7xl">
            Moon Cafe
          </h1>
          <p className="mt-4 max-w-xl text-lg text-[#ece7dc] sm:text-xl">
            {SITE_TAGLINE}
          </p>
        </div>
      </section>

      <section className="page-shell">
        <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-start">
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-white">
            A quiet room after dark.
          </h2>
          <p className="body-copy max-w-2xl text-base leading-8">{SITE_STORY}</p>
        </div>
      </section>
    </main>
  );
}
