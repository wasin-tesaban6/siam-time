import { describe, expect, it } from "vitest";
import { eras, filterLocations, getEra, getSources, isEraId, locations, sources } from "@/data";

describe("ข้อมูลประวัติศาสตร์", () => {
  it("ทุกสถานที่ เหตุการณ์ และยุคต้องมีแหล่งอ้างอิงที่มีอยู่จริงในระบบ", () => {
    for (const era of eras) expect(getSources(era.sourceIds).length).toBeGreaterThan(0);
    for (const l of locations) {
      expect(getSources(l.sourceIds).length).toBeGreaterThan(0);
      l.eraIds.forEach(getEra);
      for (const e of l.events) {
        expect(e.sourceIds.length, `${l.slug} ${e.dateLabel}`).toBeGreaterThan(0);
        for (const id of e.sourceIds) expect(l.sourceIds, `${l.slug} ${id}`).toContain(id);
      }
    }
  });

  it("id และ slug ไม่ซ้ำ", () => {
    for (const ids of [sources.map((s) => s.id), locations.map((l) => l.id), locations.map((l) => l.slug)])
      expect(new Set(ids).size).toBe(ids.length);
  });

  it("พิกัดอยู่ในประเทศไทยและช่วงเวลาถูกลำดับ", () => {
    for (const l of locations) {
      expect(l.latitude).toBeGreaterThan(5.5);
      expect(l.latitude).toBeLessThan(20.6);
      expect(l.longitude).toBeGreaterThan(97.2);
      expect(l.longitude).toBeLessThan(105.8);
    }
    for (const e of eras) expect(e.startBE).toBeLessThan(e.endBE);
  });
});

describe("การค้นหา", () => {
  const slugs = (f: Parameters<typeof filterLocations>[1]) => filterLocations(locations, f).map((l) => l.slug);

  it("ค้นด้วยชื่อหรือจังหวัด ไทยและอังกฤษ", () => {
    expect(slugs({ query: "ลำพูน" })).toEqual(["wat-phra-that-hariphunchai"]);
    expect(slugs({ query: " MAHATHAT " })).toHaveLength(2);
    expect(slugs({ query: "มหาธาตุ สุโขทัย" })).toEqual(["wat-mahathat-sukhothai"]);
    expect(slugs({ query: "ไม่มีอยู่" })).toEqual([]);
  });

  it("กรองตามยุคร่วมกับคำค้น", () => {
    expect(slugs({ eraId: "lanna" })).toEqual(["wat-phra-that-hariphunchai"]);
    expect(slugs({ eraId: "ayutthaya", query: "สุโขทัย" })).toEqual([]);
    expect(slugs({})).toHaveLength(locations.length);
  });

  it("ตรวจค่ายุคจาก URL", () => {
    expect(isEraId("sukhothai")).toBe(true);
    expect(isEraId("<script>")).toBe(false);
    expect(isEraId(["lanna"])).toBe(false);
  });
});
