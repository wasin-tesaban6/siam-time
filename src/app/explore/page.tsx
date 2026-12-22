import type { Metadata } from "next";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { isProvinceCode } from "@/data";
import { getCatalog } from "@/data/catalog";
import { getMessages } from "@/i18n";

export const metadata: Metadata = { title: getMessages().explorer.title };

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const [{ era, province }, { eras, locations }] = await Promise.all([searchParams, getCatalog()]);
  const initialEra = eras.find((e) => e.id === era)?.id ?? null;
  const initialProvince = isProvinceCode(province) ? province : null;
  return <ExplorerShell key={`${initialEra}-${initialProvince}`} eras={eras} locations={locations} initialEra={initialEra} initialProvince={initialProvince} />;
}
