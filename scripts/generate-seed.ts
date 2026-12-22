// สร้าง supabase/seed.sql จากข้อมูลใน src/data: npm run db:seed-file
import { writeFileSync } from "node:fs";
import { eras } from "@/data/eras";
import { locations } from "@/data/locations";
import { provinces } from "@/data/provinces";
import { parseCatalog } from "@/data/schema";
import { sources } from "@/data/sources";

type Value = string | number | boolean | null | undefined | string[] | { json: unknown };

function literal(v: Value): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "string") return `'${v.replaceAll("'", "''")}'`;
  if (Array.isArray(v)) return `array[${v.map(literal).join(", ")}]::text[]`;
  return `${literal(JSON.stringify(v.json))}::jsonb`;
}

/** เพิ่มแถวใหม่หรือปรับแถวเดิมตาม primary key */
function upsert(table: string, keys: string[], rows: Record<string, Value>[]): string {
  if (rows.length === 0) return "";
  const columns = Object.keys(rows[0]);
  const updates = columns.filter((c) => !keys.includes(c)).map((c) => `${c} = excluded.${c}`);
  return `insert into public.${table} (${columns.join(", ")}) values
${rows.map((r) => `  (${columns.map((c) => literal(r[c])).join(", ")})`).join(",\n")}
on conflict (${keys.join(", ")}) do ${updates.length ? `update set ${updates.join(", ")}` : "nothing"};\n`;
}

const links = <T extends { id: string }>(items: T[], own: string, other: string, ids: (item: T) => string[]) =>
  items.flatMap((item) => ids(item).map((id, i) => ({ [own]: item.id, [other]: id, sort_order: i })));

export function buildSeed(): string {
  parseCatalog({ sources, eras, locations });
  const locationRow = (status: string) =>
    locations.map((l, i) => ({
      id: l.id, slug: l.slug, status, sort_order: i, name_th: l.name.th, name_en: l.name.en, province_code: l.provinceCode,
      latitude: l.latitude, longitude: l.longitude, coordinate_note: l.coordinateNote, period: l.period,
      summary_th: l.summary.th, summary_en: l.summary.en, history_th: l.history.map((h) => h.th),
      significance_th: l.significance.th, significance_en: l.significance.en,
      current_condition_th: l.currentCondition.th, current_condition_en: l.currentCondition.en,
      reconstruction_basis_th: l.reconstructionBasis.th, reconstruction_basis_en: l.reconstructionBasis.en,
      photo: { json: l.photo },
    }));
  const ids = locations.map((l) => literal(l.id)).join(", ");
  return [
    "-- สร้างอัตโนมัติจาก src/data ด้วย npm run db:seed-file ห้ามแก้ไฟล์นี้โดยตรง",
    "begin;",
    upsert("provinces", ["code"], provinces.map((p) => ({ code: p.code, name_th: p.name.th, name_en: p.name.en }))),
    upsert("sources", ["id"], sources.map((s) => ({ ...s }))),
    upsert("eras", ["id"], eras.map((e, i) => ({
      id: e.id, sort_order: i, name_th: e.name.th, name_en: e.name.en, period: e.period, start_be: e.startBE, end_be: e.endBE,
      approximate: e.approximate, description_th: e.description.th, description_en: e.description.en,
    }))),
    upsert("era_sources", ["era_id", "source_id"], links(eras, "era_id", "source_id", (e) => e.sourceIds)),
    "-- บันทึกเป็นฉบับร่างก่อน แล้วเผยแพร่เมื่อเหตุการณ์และแหล่งอ้างอิงครบ",
    upsert("locations", ["id"], locationRow("draft")),
    `delete from public.historical_events where location_id in (${ids});`,
    `delete from public.location_models where location_id in (${ids});`,
    upsert("location_eras", ["location_id", "era_id"], links(locations, "location_id", "era_id", (l) => l.eraIds)),
    upsert("location_sources", ["location_id", "source_id"], links(locations, "location_id", "source_id", (l) => l.sourceIds)),
    upsert("historical_events", ["location_id", "year_be"], locations.flatMap((l) => l.events.map((e) => ({
      location_id: l.id, year_be: e.yearBE, date_label: e.dateLabel, title_th: e.title.th, title_en: e.title.en,
      description_th: e.description.th, description_en: e.description.en, confidence: e.confidence, source_ids: e.sourceIds,
    })))),
    upsert("location_models", ["id"], locations.flatMap((l) => l.models.map((m) => ({
      id: m.id, location_id: l.id, kind: m.kind, start_be: m.startBE, end_be: m.endBE, year_label: m.yearLabel,
      label_th: m.label.th, label_en: m.label.en, description_th: m.description.th, description_en: m.description.en,
      url: m.url, lite_url: m.liteUrl, confidence: m.confidence, source_ids: m.sourceIds,
    })))),
    `update public.locations set status = 'published' where id in (${ids});`,
    "commit;\n",
  ].filter(Boolean).join("\n");
}

if (process.argv.includes("--write")) writeFileSync("supabase/seed.sql", buildSeed());
