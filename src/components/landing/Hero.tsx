import Link from "next/link";
import type { HistoricalLocation } from "@/data";
import { getMessages } from "@/i18n";
import { CommonsPhoto } from "@/components/ui/CommonsPhoto";

export function Hero({ location }: { location: HistoricalLocation }) {
  const t = getMessages().hero;
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-navy text-cream">
      <CommonsPhoto photo={location.photo} sizes="(max-aspect-ratio: 3/2) 120vh, 100vw" priority className="absolute inset-x-0 top-0 -z-20 h-[62%] w-full object-[52%_30%] md:h-full" />
      {/* พื้นเข้มด้านล่างเท่านั้น เพื่อให้อ่านตัวหนังสือได้โดยไม่บังเจดีย์ */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-t from-navy from-51% to-transparent md:from-25%" />
      <div className="shell pb-12 pt-72 md:pb-16">
        <h1 className="text-[clamp(3.25rem,13vw,9.5rem)] font-normal leading-none tracking-[0.02em]">SIAM TIME</h1>
        <div className="mt-6 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="font-display text-lg text-gold md:text-xl">{t.tagline}</p>
            <p className="mt-2 max-w-xl">{t.lead}</p>
          </div>
          <div className="flex flex-col gap-3 xs:flex-row">
            <Link href="/explore" className="whitespace-nowrap bg-gold px-6 py-3.5 text-center font-medium text-navy hover:bg-cream">
              {t.explore}
            </Link>
            <Link href="#eras" className="whitespace-nowrap border border-cream/60 px-6 py-3.5 text-center font-medium hover:border-gold hover:text-gold">
              {t.discover}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
