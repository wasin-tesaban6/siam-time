"use client";

import Link from "next/link";
import { useState } from "react";
import { pickSources, type Catalog } from "@/data";
import { getMessages, localize } from "@/i18n";

const AXIS_START = 1600;
const AXIS_END = 2400;
const TICKS = [1600, 1800, 2000, 2200, 2400];
const position = (year: number) => ((year - AXIS_START) / (AXIS_END - AXIS_START)) * 100;

export function ErasSection({ eras, sources, locations }: Catalog) {
  const t = getMessages().eras;
  const [selectedId, setSelectedId] = useState(eras[eras.length - 1].id);
  const selected = eras.find((e) => e.id === selectedId) ?? eras[0];
  const related = locations.filter((l) => l.eraIds.includes(selected.id));

  return (
    <section id="eras" className="bg-navy py-20 text-cream md:py-28">
      <div className="shell">
        <h2 className="text-3xl md:text-4xl">{t.title}</h2>
        <p className="mt-3 max-w-2xl text-stone">{t.lead}</p>

        <div className="mt-12">
          <div aria-hidden className="relative h-7 text-sm text-stone md:ml-36">
            {TICKS.map((year, i) => (
              <span
                key={year}
                className={`absolute tabular-nums ${i === 0 ? "" : i === TICKS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
                style={{ left: `${position(year)}%` }}
              >
                {i === 0 ? `พ.ศ. ${year}` : year}
              </span>
            ))}
          </div>
          <div className="border-b border-navy-line">
            {eras.map((era) => {
              const active = era.id === selectedId;
              return (
                <button
                  key={era.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(era.id)}
                  className="group block w-full border-t border-navy-line py-3 text-left hover:bg-navy-raised md:flex md:items-center"
                >
                  <span className={`block font-display text-lg md:w-36 md:shrink-0 ${active ? "text-gold" : ""}`}>{localize(era.name)}</span>
                  <span className="relative mt-1 block h-7 md:mt-0 md:h-9 md:flex-1">
                    {TICKS.map((year) => (
                      <span key={year} aria-hidden className="absolute inset-y-0 w-px bg-navy-line" style={{ left: `${position(year)}%` }} />
                    ))}
                    <span
                      aria-hidden
                      className={`absolute inset-y-1 border border-current transition-colors ${active ? "text-gold" : "text-stone group-hover:text-cream"} ${era.approximate ? "hatch border-dashed" : "bg-current"}`}
                      style={{ left: `${position(era.startBE)}%`, width: `${position(era.endBE) - position(era.startBE)}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-stone">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-3 w-7 bg-stone" /> {t.exact}
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="hatch h-3 w-7 border border-dashed border-stone" /> {t.approximate}
            </span>
          </p>
        </div>

        <div aria-live="polite" className="mt-12 grid gap-8 md:grid-cols-[3fr_2fr] md:gap-16">
          <div>
            <h3 className="text-2xl md:text-3xl">{localize(selected.name)}</h3>
            <p className="text-gold">{selected.period}</p>
            <p className="mt-4 max-w-prose">{localize(selected.description)}</p>
            <p className="mt-4 text-sm text-stone">
              {getMessages().location.sources}:{" "}
              {pickSources(sources, selected.sourceIds).map((s, i) => (
                <span key={s.id}>
                  {i > 0 && ", "}
                  <a className="underline underline-offset-4 hover:text-cream" href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                </span>
              ))}
            </p>
          </div>
          <div>
            <p className="text-stone">{t.related}</p>
            <ul className="mt-2">
              {related.map((l) => (
                <li key={l.id}>
                  <Link href={`/locations/${l.slug}`} className="block border-b border-navy-line py-3 font-display text-lg hover:text-gold">
                    {localize(l.name)}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/explore?era=${selected.id}`} className="mt-5 inline-block text-gold underline underline-offset-8 hover:text-cream">
              {t.explore}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
