import { pickSources, type ModelState, type Source } from "@/data";
import { getMessages, localize } from "@/i18n";
import { ConfidenceLabel } from "@/components/ui/Confidence";

export function StateDescription({ model, sources, help = false }: { model: ModelState; sources: Source[]; help?: boolean }) {
  const t = getMessages();
  return (
    <div className="border-t border-navy-line bg-navy text-cream">
      <div className="shell grid gap-x-12 gap-y-3 py-6 md:grid-cols-[1fr_18rem]">
        <div aria-live="polite">
          <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="font-display text-xl">{localize(model.label)}</span>
            <ConfidenceLabel level={model.confidence} />
          </p>
          <p className="mt-2 max-w-prose">{localize(model.description)}</p>
          <p className="mt-2 text-sm text-stone">
            {t.location.sources}:{" "}
            {pickSources(sources, model.sourceIds).map((s, i) => (
              <span key={s.id}>
                {i > 0 && ", "}
                <a className="underline underline-offset-4 hover:text-cream" href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              </span>
            ))}
          </p>
        </div>
        {help && (
          <p id="viewer-help" className="text-sm text-stone">
            <span className="pointer-coarse:hidden">{t.viewer.helpMouse}</span>
            <span className="hidden pointer-coarse:inline">{t.viewer.helpTouch}</span>
          </p>
        )}
      </div>
    </div>
  );
}
