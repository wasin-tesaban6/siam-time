"use client";

import type { ModelState } from "@/data";
import { getMessages, localize } from "@/i18n";
import { ConfidenceMark } from "@/components/ui/Confidence";

interface Props {
  models: ModelState[];
  selectedId: string;
  disabled: boolean;
  onSelect: (id: string) => void;
}

/** แกนเวลา ความกว้างของแต่ละช่วงแปรผันตามจำนวนปี */
export function TimeAxis({ models, selectedId, disabled, onSelect }: Props) {
  const t = getMessages().viewer;
  const now = new Date().getFullYear() + 543;
  return (
    <div role="group" aria-label={t.timeline} className="flex gap-1">
      {models.map((m) => {
        const active = m.id === selectedId;
        return (
          <button
            key={m.id}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onSelect(m.id)}
            style={{ flexGrow: (m.endBE ?? now) - m.startBE }}
            className={`group flex min-w-22 basis-0 flex-col pb-2 text-left disabled:cursor-default ${active ? "text-gold" : "text-stone enabled:hover:text-cream"}`}
          >
            <span aria-hidden className={`mb-2 block h-2 w-full border border-current ${active ? "bg-current" : ""}`} />
            <span className="block text-sm leading-snug tabular-nums">{m.yearLabel}</span>
            <span className={`mt-0.5 flex items-start gap-2 font-display leading-snug md:text-lg ${active ? "text-cream" : ""}`}>
              <span className="mt-0.5 hidden text-gold md:block">
                <ConfidenceMark level={m.confidence} />
              </span>
              {localize(m.label)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
