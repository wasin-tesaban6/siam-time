"use client";

import type { Era } from "@/data";
import { getMessages, localize } from "@/i18n";

interface Props {
  eras: Era[];
  query: string;
  eraId: string | null;
  onQuery: (value: string) => void;
  onEra: (value: string | null) => void;
}

export function ExplorerControls({ eras, query, eraId, onQuery, onEra }: Props) {
  const t = getMessages().explorer;
  const options: { id: string | null; label: string }[] = [
    { id: null, label: t.allEras },
    ...eras.map((e) => ({ id: e.id, label: localize(e.name) })),
  ];

  return (
    <div className="lg:flex lg:items-center lg:gap-6">
      <div className="relative lg:w-80 lg:shrink-0">
        <label htmlFor="explorer-search" className="sr-only">
          {t.search}
        </label>
        <input
          id="explorer-search"
          type="text"
          inputMode="search"
          autoComplete="off"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={t.search}
          className="h-12 w-full border border-navy-line bg-navy-raised pl-4 pr-12 text-cream placeholder:text-stone"
        />
        {query && (
          <button type="button" aria-label={t.clearSearch} onClick={() => onQuery("")} className="absolute right-0 top-0 grid size-12 place-items-center text-stone hover:text-cream">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
      <div role="group" aria-label={t.eraFilter} className="-mx-4 flex gap-x-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        {options.map((o) => (
          <button
            key={o.id ?? "all"}
            type="button"
            aria-pressed={eraId === o.id}
            onClick={() => onEra(o.id)}
            className={`min-h-11 shrink-0 border-b-2 px-2.5 ${eraId === o.id ? "border-gold text-gold" : "border-transparent text-stone hover:text-cream"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
