import type { CommonsPhoto } from "@/data/types";

/** ขนาดมาตรฐานที่ Wikimedia สร้างไว้ ใช้ขนาดอื่นจะถูกปฏิเสธ */
export const COMMONS_WIDTHS = [500, 960, 1280, 1920];

export function commonsThumb(photo: CommonsPhoto, width: number): string {
  const file = encodeURIComponent(photo.file);
  return `https://thumb.wikimedia.org/wikipedia/commons/thumb/${photo.hash}/${file}/${width}px-${file}`;
}

export function commonsPage(photo: CommonsPhoto): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file)}`;
}
