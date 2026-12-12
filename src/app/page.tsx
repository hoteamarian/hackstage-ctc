import Link from "next/link";
import { mediaFor } from "@/lib/media";

/** Placeholder home: hero photo + one action. Replaced by a task. */
export default function Home() {
  const hero = mediaFor("hero");
  return (
    <section className="hero-in relative mx-auto mt-4 max-w-[1200px] overflow-hidden rounded-xl px-4 sm:px-5">
      {hero?.["169"] && (
        <picture>
          {hero["45"] && <source media="(max-width: 47.99rem)" srcSet={hero["45"].src} />}
          <img src={hero["169"].src} alt={hero.alt} className="aspect-[4/5] w-full rounded-xl object-cover md:aspect-video" />
        </picture>
      )}
      <div className="hero-copy absolute inset-x-8 bottom-8 sm:inset-x-10">
        <h1 className="text-display text-white">Fan Pass</h1>
        <Link href="/map" className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground ui-hover:bg-primary/85 ui-focus:ring-2 ui-focus:ring-ring">
          Deschide harta
        </Link>
      </div>
    </section>
  );
}
