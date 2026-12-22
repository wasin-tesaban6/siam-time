import type { HistoricalLocation } from "@/data";

export interface MapProps {
  locations: HistoricalLocation[];
  selectedLocationId: string | null;
  provinceCode: string | null;
  onSelectLocation: (id: string) => void;
  onSelectProvince: (code: string) => void;
}

/** ขอบเขตประเทศไทย [ตะวันตก, ใต้, ตะวันออก, เหนือ] */
export const THAILAND_BOUNDS: [number, number, number, number] = [97.35, 5.6, 105.65, 20.47];

export const PROVINCES_URL = "/geo/thailand-provinces.geojson";

export const colors = {
  sea: "#0b1626",
  land: "#22344e",
  landWithSites: "#3a4f6e",
  hover: "#4b6387",
  selected: "#775719",
  line: "#0b1626",
  selectedLine: "#c19a53",
} as const;
