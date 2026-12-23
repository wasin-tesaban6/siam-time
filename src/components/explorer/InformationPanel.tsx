"use client";

import Link from "next/link";
import { getProvince, pickEras, type Era, type HistoricalLocation, type Province } from "@/data";
import { getMessages, localize } from "@/i18n";
import { CommonsPhoto } from "@/components/ui/CommonsPhoto";
import { PhotoCredit } from "@/components/ui/PhotoCredit";

const linkStyle = "min-h-11 text-gold-deep underline underline-offset-8";

interface Props {
  eras: Era[];
  locations: HistoricalLocation[];
  results: HistoricalLocation[];
  provinceResults: Province[];
  provinceCode: string | null;
  selected: HistoricalLocation | null;
  onSelectLocation: (id: string | null) => void;
  onSelectProvince: (code: string | null) => void;
  onReset: () => void;
}

function LocationList({ items, onSelect }: { items: HistoricalLocation[]; onSelect: (id: string) => void }) {
  return (
    <ul className="border-b border-stone/50">
      {items.map((l) => (
        <li key={l.id} className="border-t border-stone/50">
          <button type="button" onClick={() => onSelect(l.id)} className="group w-full py-4 text-left">
            <span className="block font-display text-xl leading-snug group-hover:text-gold-deep">{localize(l.name)}</span>
            <span className="text-stone-deep">{l.period}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function InformationPanel({ eras, locations, results, provinceResults, provinceCode, selected, onSelectLocation, onSelectProvince, onReset }: Props) {
  const t = getMessages().explorer;

  if (selected) {
    return (
      <article>
        <button type="button" onClick={() => onSelectLocation(null)} className={`mb-2 ${linkStyle}`}>
          {t.back}
        </button>
        <CommonsPhoto photo={selected.photo} sizes="(min-width: 64rem) 24rem, 100vw" className="aspect-[3/2] w-full" />
        <p className="mt-1 text-xs text-stone-deep">
          <PhotoCredit photo={selected.photo} />
        </p>
        <h2 className="mt-4 text-2xl">{localize(selected.name)}</h2>
        <p className="text-stone-deep">{t.provinceHeading(localize(getProvince(selected.provinceCode).name))}</p>
        <p className="text-stone-deep">
          {pickEras(eras, selected.eraIds).map((e) => localize(e.name)).join(", ")} · {selected.period}
        </p>
        <p className="mt-3">{localize(selected.summary)}</p>
        <Link href={`/locations/${selected.slug}`} className="mt-5 block bg-navy px-6 py-3.5 text-center font-medium text-cream hover:bg-gold-deep">
          {t.open}
        </Link>
      </article>
    );
  }

  if (provinceCode) {
    const hasAny = locations.some((l) => l.provinceCode === provinceCode);
    return (
      <section>
        <button type="button" onClick={() => onSelectProvince(null)} className={`mb-2 ${linkStyle}`}>
          {t.backToAll}
        </button>
        <h2 className="mb-4 text-2xl">{t.provinceHeading(localize(getProvince(provinceCode).name))}</h2>
        {results.length > 0 ? (
          <LocationList items={results} onSelect={onSelectLocation} />
        ) : (
          <>
            <p>{hasAny ? t.provinceFiltered : t.provinceEmpty}</p>
            {hasAny && (
              <button type="button" onClick={onReset} className={`mt-2 ${linkStyle}`}>
                {t.reset}
              </button>
            )}
          </>
        )}
      </section>
    );
  }

  if (results.length === 0 && provinceResults.length === 0) {
    return (
      <div>
        <p>{t.empty}</p>
        <button type="button" onClick={onReset} className={`mt-2 ${linkStyle}`}>
          {t.reset}
        </button>
      </div>
    );
  }

  return (
    <>
      {results.length > 0 && <LocationList items={results} onSelect={onSelectLocation} />}
      {provinceResults.length > 0 && (
        <>
          <h2 className="mt-6 text-lg">{t.provinces}</h2>
          <ul>
            {provinceResults.map((p) => (
              <li key={p.code}>
                <button type="button" onClick={() => onSelectProvince(p.code)} className="min-h-11 w-full text-left hover:text-gold-deep">
                  {localize(p.name)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
