import { eras } from "./eras";
import { locations } from "./locations";
import { provinces } from "./provinces";
import { sources } from "./sources";
import type { Era, EraId, HistoricalLocation, Province, Source } from "./types";

export { eras, locations, provinces, sources };
export type * from "./types";

export function getLocation(slug: string): HistoricalLocation | undefined {
  return locations.find((l) => l.slug === slug);
}

export function getEra(id: EraId): Era {
  const era = eras.find((e) => e.id === id);
  if (!era) throw new Error(`Unknown era: ${id}`);
  return era;
}

export function getProvince(code: string): Province {
  const province = provinces.find((p) => p.code === code);
  if (!province) throw new Error(`Unknown province: ${code}`);
  return province;
}

export function isProvinceCode(value: unknown): value is string {
  return provinces.some((p) => p.code === value);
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
  provinceCode?: string | null;
}

const toWords = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

/** ค้นจากชื่อสถานที่และจังหวัด ทั้งไทยและอังกฤษ คำค้นหลายคำต้องพบครบทุกคำ */
export function filterLocations(all: HistoricalLocation[], { query = "", eraId = null, provinceCode = null }: LocationFilter) {
  const words = toWords(query);
  return all.filter((l) => {
    if (eraId && !l.eraIds.includes(eraId)) return false;
    if (provinceCode && l.provinceCode !== provinceCode) return false;
    const province = getProvince(l.provinceCode).name;
    const text = [l.name.th, l.name.en, province.th, province.en].join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

/** ค้นหาจังหวัด คืนค่าว่างเมื่อยังไม่พิมพ์คำค้น */
export function searchProvinces(query: string): Province[] {
  const words = toWords(query);
  if (words.length === 0) return [];
  return provinces.filter((p) => {
    const text = `${p.name.th} ${p.name.en}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
