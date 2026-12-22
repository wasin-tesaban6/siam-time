import type { ConfidenceLevel } from "@/data/types";
import { getMessages } from "@/i18n";

/** ทึบ = ยืนยันแล้ว, เส้นเฉียง = จำลองจากหลักฐาน, เส้นประ = ข้อสันนิษฐาน */
const markStyle: Record<ConfidenceLevel, string> = {
  VERIFIED: "border border-current bg-current",
  RECONSTRUCTED: "border border-current hatch-fine",
  INTERPRETATIVE: "border border-dashed border-current",
};

export function ConfidenceMark({ level, className = "size-3.5" }: { level: ConfidenceLevel; className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 ${markStyle[level]} ${className}`} />;
}

export function ConfidenceLabel({ level }: { level: ConfidenceLevel }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <ConfidenceMark level={level} />
      {getMessages().confidence[level].label}
    </span>
  );
}
