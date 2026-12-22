"use client";

import Link from "next/link";
import { getEra, type HistoricalLocation } from "@/data";
import { getMessages, localize } from "@/i18n";
import { CommonsPhoto } from "@/components/ui/CommonsPhoto";

interface Props {
  results: HistoricalLocation[];
  selected: HistoricalLocation | null;
  onSelect: (id: string | null) => void;
  onReset: () => void;
}

export function InformationPanel({ results, selected, onSelect, onReset }: Props) {
  const t = getMessages().explorer;

  if (selected) {
    return (
      <article>
        <button type="button" onClick={() => onSelect(null)} className="mb-2 min-h-11 text-gold-deep underline underline-offset-8">
          {t.back}
        </button>
        <CommonsPhoto photo={selected.photo} sizes="(min-width: 64rem) 24rem, 100vw" className="aspect-[3/2] w-full" />
        <h2 className="mt-4 text-2xl">{localize(selected.name)}</h2>
        <p className="text-stone-deep">
          {selected.eraIds.map((id) => localize(getEra(id).name)).join(", ")} · {selected.period}
        </p>
        <p className="mt-3">{localize(selected.summary)}</p>
        <Link href={`/locations/${selected.slug}`} className="mt-5 block bg-navy px-6 py-3.5 text-center font-medium text-cream hover:bg-gold-deep">
          {t.open}
        </Link>
      </article>
    );
  }

  if (results.length === 0) {
    return (
      <div>
        <p>{t.empty}</p>
        <button type="button" onClick={onReset} className="mt-2 min-h-11 text-gold-deep underline underline-offset-8">
          {t.reset}
        </button>
      </div>
    );
  }

  return (
    <ul className="border-b border-stone/50">
      {results.map((l) => (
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
