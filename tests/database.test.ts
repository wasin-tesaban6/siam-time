import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { eras } from "@/data/eras";
import { locations } from "@/data/locations";
import { parseCatalog } from "@/data/schema";
import { sources } from "@/data/sources";
import { buildSeed } from "../scripts/generate-seed";

const EDITOR = "00000000-0000-0000-0000-000000000001";
const VISITOR = "00000000-0000-0000-0000-000000000002";
let db: PGlite;

/** จำลองสิทธิ์ของผู้เรียก API แล้วย้อนการเปลี่ยนแปลงทั้งหมด */
async function as<T>(role: "anon" | "authenticated", user: string | null, run: (q: (sql: string) => Promise<Record<string, unknown>[]>) => Promise<T>): Promise<T> {
  let result!: T;
  await db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}; set local request.jwt.claim.sub = '${user ?? ""}';`);
    result = await run(async (sql) => (await tx.query<Record<string, unknown>>(sql)).rows);
    await tx.rollback();
  });
  return result;
}

beforeAll(async () => {
  db = new PGlite();
  // ส่วนที่ Supabase มีให้อยู่แล้ว
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    insert into auth.users values ('${EDITOR}'), ('${VISITOR}');`);
  for (const name of ["20261222000001_schema", "20261222000002_security", "20261222000003_catalog"])
    await db.exec(readFileSync(`supabase/migrations/${name}.sql`, "utf8"));
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.exec(`insert into public.editors (user_id) values ('${EDITOR}')`);
}, 60_000);

describe("ฐานข้อมูล", () => {
  it("seed.sql ตรงกับข้อมูลใน src/data และรันซ้ำได้", async () => {
    expect(readFileSync("supabase/seed.sql", "utf8")).toBe(buildSeed());
    await db.exec(buildSeed());
    expect((await db.query("select count(*)::int n from public.provinces")).rows).toEqual([{ n: 77 }]);
  });

  it("get_catalog คืนข้อมูลเหมือนชุดที่มากับโค้ด", async () => {
    const [{ get_catalog }] = await as("anon", null, (q) => q("select public.get_catalog()"));
    const catalog = parseCatalog(get_catalog);
    expect(catalog.locations).toEqual(locations);
    expect(catalog.eras).toEqual(eras);
    expect(catalog.sources).toHaveLength(sources.length);
  });

  it("ผู้ชมไม่เห็นฉบับร่าง แต่ผู้แก้ไขเห็น", async () => {
    const id = locations[0].id;
    await db.exec(`update public.locations set status = 'draft' where id = '${id}'`);
    const count = (table: string, column: string) => (q: (s: string) => Promise<Record<string, unknown>[]>) => q(`select 1 from public.${table} where ${column} = '${id}'`).then((r) => r.length);
    for (const [table, column] of [["locations", "id"], ["historical_events", "location_id"], ["location_sources", "location_id"]]) {
      expect(await as("anon", null, count(table, column)), table).toBe(0);
      expect(await as("authenticated", VISITOR, count(table, column)), table).toBe(0);
      expect(await as("authenticated", EDITOR, count(table, column)), table).toBeGreaterThan(0);
    }
    await db.exec(`update public.locations set status = 'published' where id = '${id}'`);
  });

  it("เฉพาะผู้แก้ไขที่เขียนได้", async () => {
    const insert = "insert into public.sources (id, title, publisher, url) values ('x', 'x', 'x', 'https://example.com') returning id";
    await expect(as("anon", null, (q) => q(insert))).rejects.toThrow(/permission denied/);
    await expect(as("authenticated", VISITOR, (q) => q(insert))).rejects.toThrow(/row-level security/);
    expect(await as("authenticated", EDITOR, (q) => q(insert))).toHaveLength(1);
    expect(await as("authenticated", VISITOR, (q) => q("update public.locations set name_th = 'x' returning id"))).toHaveLength(0);
    expect(await as("authenticated", VISITOR, (q) => q("delete from public.locations returning id"))).toHaveLength(0);
  });

  it("เพิ่มตัวเองเป็นผู้แก้ไขไม่ได้", async () => {
    await expect(as("authenticated", VISITOR, (q) => q(`insert into public.editors (user_id) values ('${VISITOR}')`))).rejects.toThrow(/permission denied/);
    await expect(as("authenticated", VISITOR, (q) => q("select * from public.editors"))).rejects.toThrow(/permission denied/);
  });

  it("ไม่ยอมให้เผยแพร่สถานที่หรือบันทึกเหตุการณ์ที่ไม่มีแหล่งอ้างอิง", async () => {
    const id = locations[0].id;
    await expect(db.exec(`insert into public.historical_events (location_id, year_be, date_label, title_th, description_th, confidence, source_ids) values ('${id}', 2000, 'x', 'x', 'x', 'VERIFIED', '{}')`)).rejects.toThrow(/check constraint/);
    await expect(db.exec(`insert into public.historical_events (location_id, year_be, date_label, title_th, description_th, confidence, source_ids) values ('${id}', 2000, 'x', 'x', 'x', 'VERIFIED', '{nope}')`)).rejects.toThrow(/not listed/);
    await expect(
      db.exec(`insert into public.locations select 'loc-new', 'new', 'published', 9, 'x', null, province_code, latitude, longitude, 'x', 'x', 'x', null, array['x'], 'x', null, 'x', null, 'x', null, photo, now() from public.locations where id = '${id}'`),
    ).rejects.toThrow(/before publishing/);
  });
});
