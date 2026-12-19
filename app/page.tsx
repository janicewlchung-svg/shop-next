import Image from "next/image";
import BrandMark from "./components/BrandMark";
import { SITE_STORY, SITE_TAGLINE } from "./lib/site";

export default function Home() {
  return (
    <main className="page-shell items-center justify-center">
      <p className="text-xs font-semibold tracking-[0.35em] text-[#ffe08a]">
        NIGHT CAFE
      </p>
      <h1 className="mt-5">
        <BrandMark href="" size="lg" />
      </h1>
      <figure className="cartoon-card mt-8 w-full max-w-xl overflow-hidden rounded-[28px] p-3">
        <Image
          src="/illustrations/moon-cafe-night-photo.jpg"
          alt="Moon Cafe at night, with warm windows and coffee under the moon"
          width={1200}
          height={900}
          priority
          className="w-full rounded-[22px] object-cover"
        />
      </figure>
      <p className="font-heading mt-8 max-w-xl text-center text-2xl tracking-wide text-[#ffe08a] sm:text-3xl">
        {SITE_TAGLINE}
      </p>
      <p className="body-copy mt-5 max-w-xl px-1 text-center text-base leading-7">
        {SITE_STORY}
      </p>
    </main>
  );
}
