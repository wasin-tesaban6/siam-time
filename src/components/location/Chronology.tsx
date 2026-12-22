import { pickSources, type HistoricalEvent, type Source } from "@/data";
import { getMessages, localize } from "@/i18n";
import { ConfidenceLabel } from "@/components/ui/Confidence";

export function Chronology({ events, sources }: { events: HistoricalEvent[]; sources: Source[] }) {
  const t = getMessages().location;
  return (
    <ol className="border-b border-navy-line">
      {[...events]
        .sort((a, b) => a.yearBE - b.yearBE)
        .map((event) => (
          <li key={event.yearBE} className="grid gap-x-10 gap-y-1 border-t border-navy-line py-6 md:grid-cols-[14rem_1fr_11rem]">
            <p className="font-display text-xl text-gold">{event.dateLabel}</p>
            <div>
              <h3 className="text-xl">{localize(event.title)}</h3>
              <p className="mt-1 max-w-prose">{localize(event.description)}</p>
              <p className="mt-2 text-sm text-stone">
                {t.sources}:{" "}
                {pickSources(sources, event.sourceIds).map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && ", "}
                    <a className="underline underline-offset-4 hover:text-cream" href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>
                  </span>
                ))}
              </p>
            </div>
            <div className="pt-1 text-cream">
              <ConfidenceLabel level={event.confidence} />
            </div>
          </li>
        ))}
    </ol>
  );
}
