"use client";

import type { HistoricalLocation } from "@/data";
import { getMessages, localize } from "@/i18n";

/** กรอบพิกัดที่ครอบคลุมสถานที่นำร่อง จะถูกแทนด้วย MapLibre ใน Phase 2 */
const BOUNDS = { west: 96.5, east: 103, south: 12.5, north: 20 };
const ASPECT = ((BOUNDS.east - BOUNDS.west) * Math.cos((16.25 * Math.PI) / 180)) / (BOUNDS.north - BOUNDS.south);
const LATITUDES = [13, 14, 15, 16, 17, 18, 19];
const LONGITUDES = [97, 98, 99, 100, 101, 102];

const x = (lon: number) => ((lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * 100;
const y = (lat: number) => ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * 100;

interface Props {
  locations: HistoricalLocation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function CoordinatePlot({ locations, selectedId, onSelect }: Props) {
  const t = getMessages().explorer;
  return (
    <div role="group" aria-label={t.plotLabel} className="flex size-full items-center justify-center">
      <div className="relative h-full max-w-full" style={{ aspectRatio: ASPECT }}>
        <div aria-hidden className="text-xs tabular-nums text-stone">
          {LATITUDES.map((lat) => (
            <div key={lat} className="absolute inset-x-0 border-t border-navy-line" style={{ top: `${y(lat)}%` }}>
              <span className="absolute left-1 top-0.5">{lat}°N</span>
            </div>
          ))}
          {LONGITUDES.map((lon, i) => (
            <div key={lon} className="absolute inset-y-0 border-l border-navy-line" style={{ left: `${x(lon)}%` }}>
              <span className={`absolute bottom-1 left-1 ${i % 2 === 0 ? "hidden sm:inline" : ""}`}>{lon}°E</span>
            </div>
          ))}
        </div>
        {locations.map((l) => {
          const active = l.id === selectedId;
          // จุดที่อยู่ครึ่งขวาวางชื่อไว้ด้านซ้าย เพื่อไม่ให้ล้นจอเล็ก
          const labelLeft = x(l.longitude) > 55;
          return (
            <button
              key={l.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(l.id)}
              className={`group absolute flex min-h-11 -translate-y-1/2 items-center gap-3 ${labelLeft ? "flex-row-reverse" : ""} ${active ? "text-gold" : "text-cream hover:text-gold"}`}
              style={{
                top: `${y(l.latitude)}%`,
                ...(labelLeft
                  ? { right: `calc(${100 - x(l.longitude)}% - 0.625rem)` }
                  : { left: `calc(${x(l.longitude)}% - 0.625rem)` }),
              }}
            >
              <span aria-hidden className={`size-5 shrink-0 rotate-45 border-2 border-current ${active ? "bg-gold" : "bg-navy"}`} />
              <span className="bg-navy px-1 leading-snug">
                <span className="block font-display text-base md:text-lg">{localize(l.province)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
