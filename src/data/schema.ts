import { z } from "zod";
import type { Catalog } from "./types";

/** ตรวจข้อมูลจากฐานข้อมูลก่อนแสดงผล */
const text = z.object({ th: z.string().min(1), en: z.string().optional() });
const confidence = z.enum(["VERIFIED", "RECONSTRUCTED", "INTERPRETATIVE"]);
const sourceIds = z.array(z.string()).min(1);
const httpUrl = z.url({ protocol: /^https?$/ });
const modelUrl = z.string().regex(/^(\/|https:\/\/).+\.glb$/);

const source = z.object({ id: z.string(), title: z.string(), publisher: z.string(), url: httpUrl });

const era = z.object({
  id: z.string(),
  name: text,
  period: z.string(),
  startBE: z.number().int(),
  endBE: z.number().int(),
  approximate: z.boolean(),
  description: text,
  sourceIds,
});

const location = z.object({
  id: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: text,
  provinceCode: z.string().regex(/^TH-\d{2}$/),
  latitude: z.number().min(5.5).max(20.6),
  longitude: z.number().min(97.2).max(105.8),
  coordinateNote: z.string(),
  eraIds: z.array(z.string()).min(1),
  period: z.string(),
  summary: text,
  history: z.array(text).min(1),
  significance: text,
  currentCondition: text,
  reconstructionBasis: text,
  events: z
    .array(z.object({ yearBE: z.number().int(), dateLabel: z.string(), title: text, description: text, confidence, sourceIds }))
    .min(1),
  photo: z.object({
    file: z.string(),
    hash: z.string().regex(/^[0-9a-f]\/[0-9a-f]{2}$/),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    alt: text,
    caption: text,
    author: z.string(),
    license: z.string(),
    licenseUrl: httpUrl,
  }),
  sourceIds,
  models: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(["current", "historical"]),
      startBE: z.number().int(),
      endBE: z.number().int().nullable(),
      yearLabel: z.string(),
      label: text,
      description: text,
      url: modelUrl,
      liteUrl: modelUrl,
      confidence,
      sourceIds,
    }),
  ),
});

const catalogSchema = z
  .object({ sources: z.array(source), eras: z.array(era).min(1), locations: z.array(location).min(1) })
  .superRefine((c, ctx) => {
    const known = new Set(c.sources.map((s) => s.id));
    const eraIds = new Set(c.eras.map((e) => e.id));
    const report = (message: string) => ctx.addIssue({ code: "custom", message });
    for (const e of c.eras) for (const id of e.sourceIds) if (!known.has(id)) report(`era ${e.id}: unknown source ${id}`);
    for (const l of c.locations) {
      for (const id of [...l.sourceIds, ...l.events.flatMap((e) => e.sourceIds), ...l.models.flatMap((m) => m.sourceIds)])
        if (!known.has(id)) report(`${l.slug}: unknown source ${id}`);
      for (const id of l.eraIds) if (!eraIds.has(id)) report(`${l.slug}: unknown era ${id}`);
    }
  });

export function parseCatalog(value: unknown): Catalog {
  return catalogSchema.parse(value);
}
