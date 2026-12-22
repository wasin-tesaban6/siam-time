import type { MetadataRoute } from "next";
import { getCatalog } from "@/data/catalog";
import { siteUrl } from "./site";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { locations } = await getCatalog();
  return ["/", "/explore", ...locations.map((l) => `/locations/${l.slug}`)].map((path) => ({ url: new URL(path, siteUrl).href }));
}
