import type { HistoricalLocation } from "@/data";
import { getMessages, localize } from "@/i18n";
import { CommonsPhoto } from "@/components/ui/CommonsPhoto";
import { PhotoCredit } from "@/components/ui/PhotoCredit";

/**
 * พื้นที่หลักของหน้าสถานที่ ตอนนี้แสดงภาพถ่ายปัจจุบัน
 * Phase 4 จะแทนภาพด้วยตัวแสดงโมเดล 3 มิติเมื่อ currentModelUrl มีค่า
 */
export function ViewerStage({ location }: { location: HistoricalLocation }) {
  const t = getMessages().location;
  return (
    <figure className="bg-navy text-cream">
      <CommonsPhoto photo={location.photo} sizes="100vw" priority className="h-[52svh] min-h-72 w-full object-[50%_60%] md:h-[68svh]" />
      <figcaption className="shell flex flex-col gap-1 py-4 text-sm text-stone md:flex-row md:justify-between md:gap-8">
        <span>{localize(location.photo.caption)}</span>
        <PhotoCredit photo={location.photo} />
      </figcaption>
      {location.currentModelUrl === null && <p className="sr-only">{t.viewerPending}</p>}
    </figure>
  );
}
