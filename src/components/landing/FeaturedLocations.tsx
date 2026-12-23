import Link from "next/link";
import type { HistoricalLocation } from "@/data";
import { getMessages, localize } from "@/i18n";
import { CommonsPhoto } from "@/components/ui/CommonsPhoto";

function Item({ location, large = false }: { location: HistoricalLocation; large?: boolean }) {
  return (
    <Link href={`/locations/${location.slug}`} className={`group block ${large ? "lg:row-span-2" : ""}`}>
      <div className="overflow-hidden">
        <CommonsPhoto
          photo={location.photo}
          sizes={large ? "(min-width: 64rem) 58vw, 100vw" : "(min-width: 64rem) 38vw, 100vw"}
          className={`w-full transition-transform duration-500 group-hover:scale-[1.02] ${large ? "aspect-[4/3] lg:aspect-[5/6]" : "aspect-[3/2]"}`}
        />
      </div>
      <h3 className={`mt-4 group-hover:text-gold-deep ${large ? "text-2xl md:text-3xl" : "text-xl"}`}>{localize(location.name)}</h3>
      <p className="text-stone-deep">
        {location.period}
        {location.models.length > 0 && <span className="font-medium text-gold-deep"> · {getMessages().featured.has3d}</span>}
      </p>
      {large && <p className="mt-2 max-w-prose">{localize(location.summary)}</p>}
    </Link>
  );
}

export function FeaturedLocations({ locations, total }: { locations: HistoricalLocation[]; total: number }) {
  const t = getMessages().featured;
  const [first, ...rest] = locations;
  return (
    <section id="locations" className="py-20 md:py-28">
      <div className="shell">
        <h2 className="text-3xl md:text-4xl">{t.title}</h2>
        <p className="mt-3 max-w-2xl text-stone-deep">{t.lead}</p>
        <div className="mt-10 grid gap-x-8 gap-y-12 lg:grid-cols-[3fr_2fr]">
          <Item location={first} large />
          {rest.map((l) => (
            <Item key={l.id} location={l} />
          ))}
        </div>
        <Link href="/explore" className="mt-10 inline-flex min-h-11 items-center text-gold-deep underline underline-offset-8 hover:text-charcoal">
          {t.all(total)}
        </Link>
      </div>
    </section>
  );
}
