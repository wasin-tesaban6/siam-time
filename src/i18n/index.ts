import type { LocalizedText } from "@/data/types";
import { th, type Messages } from "./th";

export type Locale = "th" | "en";
export const defaultLocale: Locale = "th";

/** เพิ่มภาษาอังกฤษ: สร้าง en.ts ให้ครบตาม Messages แล้วเพิ่มในตารางนี้ */
const messages: Partial<Record<Locale, Messages>> = { th };

export function getMessages(locale: Locale = defaultLocale): Messages {
  return messages[locale] ?? th;
}

export function localize(text: LocalizedText, locale: Locale = defaultLocale): string {
  return text[locale] ?? text.th;
}
