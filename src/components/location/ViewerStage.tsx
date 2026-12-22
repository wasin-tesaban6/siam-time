import type { HistoricalLocation } from "@/data";
import { localize } from "@/i18n";
import { CommonsPhoto } from "@/components/ui/CommonsPhoto";
import { PhotoCredit } from "@/components/ui/PhotoCredit";

/**
 * ภาพถ่ายปัจจุบันเต็มความกว้างพร้อมเครดิต ใช้เป็นพื้นที่หลักเมื่อสถานที่ยังไม่มีโมเดล 3 มิติ
 */
export function ViewerStage({ location, priority = false }: { location: HistoricalLocation; priority?: boolean }) {
  return (
    <figure className="bg-navy text-cream">
      <CommonsPhoto photo={location.photo} sizes="100vw" priority={priority} className="h-[52svh] min-h-72 w-full object-[50%_60%] md:h-[68svh]" />
      <figcaption className="shell flex flex-col gap-1 py-4 text-sm text-stone md:flex-row md:justify-between md:gap-8">
        <span>{localize(location.photo.caption)}</span>
        <PhotoCredit photo={location.photo} />
      </figcaption>
    </figure>
  );
}
