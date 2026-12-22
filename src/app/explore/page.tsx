import type { Metadata } from "next";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { isEraId } from "@/data";
import { getMessages } from "@/i18n";

export const metadata: Metadata = { title: getMessages().explorer.title };

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const { era } = await searchParams;
  const initialEra = isEraId(era) ? era : null;
  return <ExplorerShell key={initialEra ?? "all"} initialEra={initialEra} />;
}
