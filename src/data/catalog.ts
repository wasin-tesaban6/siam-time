import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { eras } from "./eras";
import { locations } from "./locations";
import { parseCatalog } from "./schema";
import { sources } from "./sources";
import type { Catalog } from "./types";

/** ข้อมูลชุดที่มากับโค้ด ใช้เมื่อยังไม่ได้ตั้งค่า Supabase หรือฐานข้อมูลขัดข้อง */
export const bundledCatalog: Catalog = { sources, eras, locations };

const REVALIDATE_SECONDS = 600;
const TIMEOUT_MS = 6000;

async function fetchCatalog(url: string, key: string): Promise<Catalog> {
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS), next: { revalidate: REVALIDATE_SECONDS, tags: ["catalog"] } }),
    },
  });
  const { data, error } = await supabase.rpc("get_catalog", undefined, { get: true });
  if (error) throw new Error(error.message);
  return parseCatalog(data);
}

export const getCatalog = cache(async (): Promise<Catalog> => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return bundledCatalog;
  try {
    return await fetchCatalog(url, key);
  } catch (error) {
    console.error("[catalog] Supabase unavailable, using bundled data:", error instanceof Error ? error.message : error);
    return bundledCatalog;
  }
});
