"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import { filterLocations, locations, type EraId } from "@/data";
import { getMessages } from "@/i18n";
import { CoordinatePlot } from "./CoordinatePlot";
import { ExplorerControls } from "./ExplorerControls";
import { InformationPanel } from "./InformationPanel";

const DRAG_THRESHOLD = 36;

export function ExplorerShell({ initialEra }: { initialEra: EraId | null }) {
  const t = getMessages().explorer;
  const [query, setQuery] = useState("");
  const [eraId, setEraId] = useState<EraId | null>(initialEra);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  const results = useMemo(() => filterLocations(locations, { query, eraId }), [query, eraId]);
  // ถ้าตัวกรองตัดสถานที่ที่เลือกอยู่ออก ให้กลับไปแสดงรายชื่อ
  const selected = results.find((l) => l.id === selectedId) ?? null;

  const select = (id: string | null) => {
    setSelectedId(id);
    if (id) setSheetOpen(true);
  };

  const reset = () => {
    setQuery("");
    setEraId(null);
  };

  const endDrag = (e: PointerEvent) => {
    if (dragStart.current === null) return;
    const delta = e.clientY - dragStart.current;
    dragStart.current = null;
    if (Math.abs(delta) < DRAG_THRESHOLD) return;
    dragged.current = true;
    setSheetOpen(delta < 0);
  };

  return (
    <div className="relative h-[calc(100svh-4rem)] overflow-hidden bg-navy text-cream lg:grid lg:min-h-[36rem] lg:grid-cols-[1fr_25rem]">
      <section className="flex h-full min-w-0 flex-col p-4 pb-32 md:p-6 md:pb-32 lg:pb-6">
        <h1 className="sr-only">{t.title}</h1>
        <div className="lg:max-w-xl">
          <ExplorerControls query={query} eraId={eraId} onQuery={setQuery} onEra={setEraId} />
        </div>
        <div className="min-h-0 flex-1 py-3">
          <CoordinatePlot locations={results} selectedId={selected?.id ?? null} onSelect={select} />
        </div>
        <p className="text-sm text-stone">{t.plotNote}</p>
      </section>

      <aside
        aria-label={t.panel}
        className={`absolute inset-x-0 bottom-0 z-10 flex h-[72%] flex-col bg-cream text-charcoal transition-transform duration-300 lg:static lg:h-full lg:min-h-0 lg:translate-y-0 ${sheetOpen ? "translate-y-0" : "translate-y-[calc(100%-6.5rem)]"}`}
      >
        <button
          type="button"
          aria-expanded={sheetOpen}
          aria-controls="explorer-panel"
          aria-label={sheetOpen ? t.collapse : t.expand}
          className="grid h-11 shrink-0 touch-none place-items-center lg:hidden"
          onPointerDown={(e) => {
            dragStart.current = e.clientY;
            dragged.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={endDrag}
          onPointerCancel={() => {
            dragStart.current = null;
          }}
          onClick={() => {
            // การลากจบด้วย click เสมอ จึงต้องข้าม click ที่มาจากการลาก
            if (dragged.current) dragged.current = false;
            else setSheetOpen((v) => !v);
          }}
        >
          <span aria-hidden className="h-1 w-12 bg-stone" />
        </button>
        <p aria-live="polite" className="shrink-0 px-5 pb-3 text-stone-deep lg:pt-6">
          {t.count(results.length)}
        </p>
        <div id="explorer-panel" className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 lg:visible ${sheetOpen ? "visible" : "invisible"}`}>
          <InformationPanel results={results} selected={selected} onSelect={select} onReset={reset} />
        </div>
      </aside>
    </div>
  );
}
