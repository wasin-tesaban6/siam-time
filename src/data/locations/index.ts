import type { HistoricalLocation } from "../types";
import { chiangRaiLocations } from "./chiang-rai";
import { siteModels } from "./models";
import { pilotLocations } from "./pilot";

/** แยกไฟล์ตามจังหวัด เพิ่มจังหวัดใหม่โดยสร้างไฟล์แล้วต่อท้ายที่นี่ */
export const locations: HistoricalLocation[] = [...pilotLocations, ...chiangRaiLocations].map((l) => ({ ...l, models: siteModels[l.id] ?? l.models }));
