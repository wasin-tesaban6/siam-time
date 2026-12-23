import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filterLocations, getProvince, pickFeatured, provinces, searchProvinces } from "@/data";
import { eras } from "@/data/eras";
import { locations } from "@/data/locations";
import { parseCatalog } from "@/data/schema";
import { sources } from "@/data/sources";

describe("ข้อมูลประวัติศาสตร์", () => {
  it("ผ่านการตรวจรูปแบบ และทุกการอ้างอิงมีอยู่จริง", () => {
    expect(parseCatalog({ sources, eras, locations }).locations).toEqual(locations);
    for (const l of locations)
      for (const item of [...l.events, ...l.models])
        for (const id of item.sourceIds) expect(l.sourceIds, `${l.slug} ${id}`).toContain(id);
  });

  it("ปฏิเสธข้อมูลที่ไม่มีแหล่งอ้างอิงหรือมีลิงก์อันตราย", () => {
    const [first] = locations;
    expect(() => parseCatalog({ sources, eras, locations: [{ ...first, sourceIds: [] }] })).toThrow();
    expect(() => parseCatalog({ sources, eras, locations: [{ ...first, sourceIds: ["missing"] }] })).toThrow();
    expect(() => parseCatalog({ sources: [{ ...sources[0], url: "javascript:alert(1)" }], eras, locations })).toThrow();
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

describe("แผนที่จังหวัด", () => {
  interface Feature { properties: { code: string }; geometry: { type: string; coordinates: number[][][] | number[][][][] } }
  const geo = JSON.parse(readFileSync("public/geo/thailand-provinces.geojson", "utf8")) as { features: Feature[] };

  const contains = (f: Feature, lon: number, lat: number) => {
    const polygons = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][];
    return polygons.some(([ring]) => {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    });
  };

  it("มีครบ 77 จังหวัดและรหัสตรงกับ GeoJSON", () => {
    expect(provinces).toHaveLength(77);
    expect(new Set(provinces.map((p) => p.name.th)).size).toBe(77);
    expect(geo.features.map((f) => f.properties.code).sort()).toEqual(provinces.map((p) => p.code).sort());
  });

  it("จุดสถานที่และจุดวางชื่ออยู่ในขอบเขตจังหวัดของตัวเอง", () => {
    const shape = (code: string) => geo.features.find((f) => f.properties.code === code)!;
    for (const l of locations) expect(contains(shape(l.provinceCode), l.longitude, l.latitude), l.slug).toBe(true);
    for (const p of provinces) expect(contains(shape(p.code), ...p.label), p.name.th).toBe(true);
  });

  it("ค้นหาจังหวัดได้ทั้งไทยและอังกฤษ", () => {
    expect(searchProvinces("เชียง").map((p) => p.name.en)).toEqual(["Chiang Mai", "Chiang Rai"]);
    expect(searchProvinces("phuket")).toEqual([getProvince("TH-83")]);
    expect(searchProvinces("  ")).toEqual([]);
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
    expect(slugs({ eraId: "lanna", query: "ลำพูน" })).toEqual(["wat-phra-that-hariphunchai"]);
    expect(slugs({ eraId: "lanna", provinceCode: "TH-57" })).toHaveLength(8);
    expect(slugs({ eraId: "ayutthaya", query: "สุโขทัย" })).toEqual([]);
    expect(slugs({})).toHaveLength(locations.length);
  });

  it("หน้าแรกเลือกสถานที่ที่มีแบบจำลองก่อน และไม่ซ้ำจังหวัด", () => {
    const featured = pickFeatured(locations, 3);
    expect(featured.map((l) => l.slug)).toEqual(["wat-mahathat-ayutthaya", "wat-pa-sak-chiang-saen", "wat-mahathat-sukhothai"]);
  });
});
