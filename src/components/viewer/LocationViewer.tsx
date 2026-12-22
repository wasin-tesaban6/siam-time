"use client";

import dynamic from "next/dynamic";
import type { ModelState, Source } from "@/data";
import { getMessages, localize } from "@/i18n";

const Placeholder = () => (
  <div className="grid h-[58svh] min-h-80 place-items-center bg-navy text-stone md:h-[70svh]">{getMessages().viewer.loading}</div>
);

// Three.js ดาวน์โหลดเฉพาะหน้าที่มีโมเดล
const HistoricalViewer = dynamic(() => import("./HistoricalViewer"), { ssr: false, loading: Placeholder });

/** ไฟล์สภาพแวดล้อมอยู่โฟลเดอร์เดียวกับโมเดลของสถานที่ */
export function LocationViewer({ name, models, sources }: { name: string; models: ModelState[]; sources: Source[] }) {
  const folder = models[0].url.slice(0, models[0].url.lastIndexOf("/"));
  return (
    <>
      <HistoricalViewer name={name} models={models} sources={sources} siteUrl={`${folder}/site.glb`} siteLiteUrl={`${folder}/site-lite.glb`} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={models[models.length - 1].url.replace(/\.glb$/, ".webp")} alt={localize(models[models.length - 1].label)} />
      </noscript>
    </>
  );
}
