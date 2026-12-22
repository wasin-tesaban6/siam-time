import type { Metadata } from "next";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { isEraId, isProvinceCode } from "@/data";
import { getMessages } from "@/i18n";

export const metadata: Metadata = { title: getMessages().explorer.title };

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const { era, province } = await searchParams;
  const initialEra = isEraId(era) ? era : null;
  const initialProvince = isProvinceCode(province) ? province : null;
  return <ExplorerShell key={`${initialEra}-${initialProvince}`} initialEra={initialEra} initialProvince={initialProvince} />;
}
