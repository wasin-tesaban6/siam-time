/** ข้อความหลายภาษา: ไทยจำเป็นเสมอ อังกฤษเติมภายหลังได้ */
export interface LocalizedText {
  th: string;
  en?: string;
}

/**
 * VERIFIED        มีหลักฐานสนับสนุนชัดเจน
 * RECONSTRUCTED   แบบจำลองจากหลักฐานและการศึกษาทางวิชาการ
 * INTERPRETATIVE  การตีความ หรือส่วนที่ยังไม่มีหลักฐานชัดเจน
 */
export type ConfidenceLevel = "VERIFIED" | "RECONSTRUCTED" | "INTERPRETATIVE";

export interface Province {
  /** รหัส ISO 3166-2 เช่น "TH-14" */
  code: string;
  name: LocalizedText;
  /** จุดวางชื่อ [ลองจิจูด, ละติจูด] */
  label: [number, number];
  /** [ตะวันตก, ใต้, ตะวันออก, เหนือ] */
  bounds: [number, number, number, number];
}

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
}

export interface Era {
  id: string;
  name: LocalizedText;
  /** ช่วงเวลาเป็นข้อความที่แสดงต่อผู้ใช้ */
  period: string;
  /** ปี พ.ศ. ใช้วาดแถบเวลาเท่านั้น */
  startBE: number;
  endBE: number;
  /** true = ขอบเขตโดยประมาณ */
  approximate: boolean;
  description: LocalizedText;
  sourceIds: string[];
}

export interface HistoricalEvent {
  /** ปี พ.ศ. ใช้เรียงลำดับ */
  yearBE: number;
  /** ข้อความวันเวลาที่แสดง เช่น "ราวพุทธศตวรรษที่ 17" */
  dateLabel: string;
  title: LocalizedText;
  description: LocalizedText;
  confidence: ConfidenceLevel;
  sourceIds: string[];
}

export interface CommonsPhoto {
  /** ชื่อไฟล์บน Wikimedia Commons */
  file: string;
  /** โฟลเดอร์ hash ของไฟล์ เช่น "8/8d" */
  hash: string;
  width: number;
  height: number;
  alt: LocalizedText;
  caption: LocalizedText;
  author: string;
  license: string;
  licenseUrl: string;
}

export interface HistoricalLocation {
  id: string;
  slug: string;
  name: LocalizedText;
  provinceCode: string;
  latitude: number;
  longitude: number;
  coordinateNote: string;
  eraIds: string[];
  /** ช่วงเวลาหลักของสถานที่ */
  period: string;
  summary: LocalizedText;
  history: LocalizedText[];
  significance: LocalizedText;
  currentCondition: LocalizedText;
  /** สิ่งที่หลักฐานบอกได้เกี่ยวกับรูปแบบในอดีต */
  reconstructionBasis: LocalizedText;
  events: HistoricalEvent[];
  photo: CommonsPhoto;
  sourceIds: string[];
  /** ว่าง = ยังไม่มีโมเดล */
  models: ModelState[];
}

/** โมเดล 3 มิติของช่วงเวลาหนึ่ง */
export interface ModelState {
  id: string;
  kind: "current" | "historical";
  startBE: number;
  /** null = ถึงปัจจุบัน */
  endBE: number | null;
  yearLabel: string;
  label: LocalizedText;
  description: LocalizedText;
  url: string;
  /** รุ่นเบาสำหรับมือถือ */
  liteUrl: string;
  confidence: ConfidenceLevel;
  sourceIds: string[];
}

export interface Catalog {
  sources: Source[];
  eras: Era[];
  locations: HistoricalLocation[];
}
