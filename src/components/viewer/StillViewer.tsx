"use client";

import { useState } from "react";
import type { ModelState, Source } from "@/data";
import { getMessages, localize } from "@/i18n";
import { StateDescription } from "./StateDescription";
import { TimeAxis } from "./TimeAxis";

/** ภาพนิ่งของแต่ละช่วงเวลา ใช้เมื่ออุปกรณ์แสดง 3 มิติไม่ได้ */
export function StillViewer({ models, sources }: { models: ModelState[]; sources: Source[] }) {
  const t = getMessages().viewer;
  const [selectedId, setSelectedId] = useState(models.find((m) => m.kind === "current")?.id ?? models[0].id);
  const selected = models.find((m) => m.id === selectedId) ?? models[0];
  return (
    <section className="bg-navy text-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={selected.url.replace(/\.glb$/, ".webp")} width={1600} height={900} alt={t.stillAlt(localize(selected.label))} className="h-[58svh] min-h-80 w-full object-cover md:h-[70svh]" />
      <div className="shell py-5">
        <p className="mb-4 text-sm text-stone">{t.unsupported}</p>
        <TimeAxis models={models} selectedId={selectedId} disabled={false} onSelect={setSelectedId} />
      </div>
      <StateDescription model={selected} sources={sources} />
    </section>
  );
}
