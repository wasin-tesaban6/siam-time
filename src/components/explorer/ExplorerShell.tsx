"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import { filterLocations, searchProvinces, type Era, type HistoricalLocation } from "@/data";
import { getMessages } from "@/i18n";
import { ExplorerControls } from "./ExplorerControls";
import { InformationPanel } from "./InformationPanel";
import { ThailandMap } from "./ThailandMap";

const DRAG_THRESHOLD = 36;

interface Props {
  eras: Era[];
  locations: HistoricalLocation[];
  initialEra: string | null;
  initialProvince: string | null;
}

export function ExplorerShell({ eras, locations, initialEra, initialProvince }: Props) {
  const t = getMessages().explorer;
  const [query, setQuery] = useState("");
  const [eraId, setEraId] = useState<string | null>(initialEra);
  const [provinceCode, setProvinceCode] = useState<string | null>(initialProvince);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(initialProvince !== null);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  // แผนที่แสดงทุกจุดที่ผ่านตัวกรอง ส่วนแผงข้อมูลจำกัดตามจังหวัดที่เลือก
  const visible = useMemo(() => filterLocations(locations, { query, eraId }), [locations, query, eraId]);
  const results = useMemo(() => filterLocations(visible, { provinceCode }), [visible, provinceCode]);
  const provinceResults = useMemo(() => searchProvinces(query), [query]);
  // ถ้าตัวกรองตัดสถานที่ที่เลือกอยู่ออก ให้กลับไปแสดงรายชื่อ
  const selected = results.find((l) => l.id === selectedId) ?? null;

  const selectLocation = (id: string | null) => {
    setSelectedId(id);
    if (!id) return;
    setProvinceCode(locations.find((l) => l.id === id)?.provinceCode ?? null);
    setSheetOpen(true);
  };

  const selectProvince = (code: string | null) => {
    setSelectedId(null);
    setProvinceCode(code);
    if (code) {
      setQuery("");
      setSheetOpen(true);
    }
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
      <section className="flex h-full min-w-0 flex-col pb-26 lg:pb-0">
        <h1 className="sr-only">{t.title}</h1>
        <div className="border-b border-navy-line p-4 pb-1 md:px-6 lg:max-w-none">
          <ExplorerControls eras={eras} query={query} eraId={eraId} onQuery={setQuery} onEra={setEraId} />
        </div>
        <div className="relative min-h-0 flex-1">
          <ThailandMap
            locations={visible}
            selectedLocationId={selected?.id ?? null}
            provinceCode={provinceCode}
            onSelectLocation={selectLocation}
            onSelectProvince={selectProvince}
          />
        </div>
        <p className="border-t border-navy-line px-4 py-2 text-xs text-stone md:px-6">
          <span className="hidden md:inline">{t.mapHint} · </span>
          {t.mapSource}
        </p>
      </section>

      {/* มุมโค้งบนมือถือกันไม่ให้ Chrome ตัดภาพแผนที่ส่วนบนทิ้งเมื่อแผงทับ canvas */}
      <aside
        aria-label={t.panel}
        className={`absolute inset-x-0 bottom-0 z-10 flex flex-col bg-cream text-charcoal transition-transform duration-300 max-lg:rounded-t-lg lg:static lg:h-full lg:min-h-0 lg:translate-y-0 ${selected ? "h-[72%]" : "h-[48%]"} ${sheetOpen ? "translate-y-0" : "translate-y-[calc(100%-6.5rem)]"}`}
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
          <InformationPanel
            eras={eras}
            locations={locations}
            results={results}
            provinceResults={provinceResults}
            provinceCode={provinceCode}
            selected={selected}
            onSelectLocation={selectLocation}
            onSelectProvince={selectProvince}
            onReset={reset}
          />
        </div>
      </aside>
    </div>
  );
}
