"use client";

import { useCallback, useEffect, useState } from "react";
import type { CommonsPhoto as Photo } from "@/data/types";
import { localize } from "@/i18n";
import { COMMONS_WIDTHS, commonsThumb } from "./commons";

/** Wikimedia จำกัดความถี่ต่อเครือข่าย จึงรอแล้วลองใหม่ก่อนแสดงข้อความแทนภาพ (มิลลิวินาที) */
const RETRY_DELAYS = [2500, 9000];

interface Props {
  photo: Photo;
  sizes: string;
  className?: string;
  priority?: boolean;
}

export function CommonsPhoto({ photo, sizes, className = "", priority = false }: Props) {
  const [failed, setFailed] = useState(false);
  const [retries, setRetries] = useState(0);
  const alt = localize(photo.alt);

  useEffect(() => {
    if (!failed || retries >= RETRY_DELAYS.length) return;
    const timer = setTimeout(() => {
      setRetries(retries + 1);
      setFailed(false);
    }, RETRY_DELAYS[retries]);
    return () => clearTimeout(timer);
  }, [failed, retries]);

  // รูปจาก SSR อาจโหลดล้มเหลวก่อน hydrate ทำให้ onError ไม่ถูกเรียก จึงตรวจซ้ำตอน mount
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.currentSrc && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-navy-raised p-6 text-center text-stone ${className}`}>
        <span className="text-sm">{alt}</span>
      </div>
    );
  }

  return (
    // ใช้ภาพย่อหลายขนาดของ Wikimedia โดยตรง จึงไม่ต้องผ่าน next/image
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={checkLoaded}
      src={commonsThumb(photo, 960)}
      srcSet={COMMONS_WIDTHS.filter((w) => w < photo.width).map((w) => `${commonsThumb(photo, w)} ${w}w`).join(", ")}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(true)}
      // ภาพแนวตั้งมักเป็นเจดีย์ ให้เห็นส่วนยอดเมื่อถูกครอบเป็นแนวนอน
      className={`object-cover ${photo.height > photo.width ? "object-[50%_12%]!" : ""} ${className}`}
    />
  );
}
