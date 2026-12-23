import { provinces } from "./provinces";
import type { Era, HistoricalLocation, Province, Source } from "./types";

export { provinces };
export type * from "./types";

export function getProvince(code: string): Province {
  const province = provinces.find((p) => p.code === code);
  if (!province) throw new Error(`Unknown province: ${code}`);
  return province;
}

export function isProvinceCode(value: unknown): value is string {
  return provinces.some((p) => p.code === value);
}

export function pickEras(eras: Era[], ids: string[]): Era[] {
  return ids.flatMap((id) => eras.find((e) => e.id === id) ?? []);
}

export function pickSources(sources: Source[], ids: string[]): Source[] {
  return ids.flatMap((id) => sources.find((s) => s.id === id) ?? []);
}

/** เลือกสถานที่ขึ้นหน้าแรก: ที่มีแบบจำลองก่อน แล้วเติมด้วยจังหวัดที่ยังไม่ซ้ำ */
export function pickFeatured(all: HistoricalLocation[], limit: number): HistoricalLocation[] {
  const picked = all.filter((l) => l.models.length > 0);
  for (const l of all) if (!picked.some((p) => p.provinceCode === l.provinceCode)) picked.push(l);
  return picked.slice(0, limit);
}

export interface LocationFilter {
  query?: string;
  eraId?: string | null;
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
