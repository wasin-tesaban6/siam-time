import { eras } from "./eras";
import { locations } from "./locations";
import { sources } from "./sources";
import type { Era, EraId, HistoricalLocation, Source } from "./types";

export { eras, locations, sources };
export type * from "./types";

export function getLocation(slug: string): HistoricalLocation | undefined {
  return locations.find((l) => l.slug === slug);
}

export function getEra(id: EraId): Era {
  const era = eras.find((e) => e.id === id);
  if (!era) throw new Error(`Unknown era: ${id}`);
  return era;
}

export function isEraId(value: unknown): value is EraId {
  return eras.some((e) => e.id === value);
}

export function getSources(ids: string[]): Source[] {
  return ids.map((id) => {
    const source = sources.find((s) => s.id === id);
    if (!source) throw new Error(`Unknown source: ${id}`);
    return source;
  });
}

export interface LocationFilter {
  query?: string;
  eraId?: EraId | null;
}

/** ค้นจากชื่อสถานที่และจังหวัด ทั้งไทยและอังกฤษ คำค้นหลายคำต้องพบครบทุกคำ */
export function filterLocations(all: HistoricalLocation[], { query = "", eraId = null }: LocationFilter) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return all.filter((l) => {
    if (eraId && !l.eraIds.includes(eraId)) return false;
    const text = [l.name.th, l.name.en, l.province.th, l.province.en].join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
