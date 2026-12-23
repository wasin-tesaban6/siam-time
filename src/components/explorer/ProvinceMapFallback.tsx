"use client";

import { useEffect, useState } from "react";
import { getProvince } from "@/data";
import { getMessages, localize } from "@/i18n";
import { clusterPoints } from "./cluster";
import { colors, PROVINCES_URL, THAILAND_BOUNDS, type MapProps } from "./map-types";

type Ring = [number, number][];
interface Shape {
  code: string;
  path: string;
}

const [west, south, east, north] = THAILAND_BOUNDS;
const SCALE = 60;
const K = Math.cos((13 * Math.PI) / 180);
const px = (lon: number) => (lon - west) * K * SCALE;
const py = (lat: number) => (north - lat) * SCALE;

function toPath(geometry: { type: string; coordinates: unknown }): string {
  const polygons = (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates) as Ring[][];
  return polygons
    .flat()
    .map((ring) => `M${ring.map(([lon, lat]) => `${px(lon).toFixed(1)} ${py(lat).toFixed(1)}`).join("L")}Z`)
    .join("");
}

/** แผนที่ SVG สำหรับอุปกรณ์ที่ไม่รองรับ WebGL */
export function ProvinceMapFallback({ locations, selectedLocationId, provinceCode, onSelectLocation, onSelectProvince }: MapProps) {
  const t = getMessages().explorer;
  const [shapes, setShapes] = useState<Shape[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(PROVINCES_URL, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { features: { properties: { code: string }; geometry: { type: string; coordinates: unknown } }[] }) =>
        setShapes(data.features.map((f) => ({ code: f.properties.code, path: toPath(f.geometry) }))),
      )
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  // รวมเฉพาะจุดในจังหวัดเดียวกัน แผนที่นี้ซูมไม่ได้จึงเปิดรายชื่อของจังหวัดแทน
  const clusters = [...new Set(locations.map((l) => l.provinceCode))].flatMap((code) =>
    clusterPoints(locations.filter((l) => l.provinceCode === code), (l) => ({ x: px(l.longitude), y: py(l.latitude) }), 36),
  );

  if (!shapes) return <p className="absolute inset-0 grid place-items-center p-8 text-center text-stone">{failed ? t.mapError : t.mapLoading}</p>;

  return (
    <svg viewBox={`0 0 ${px(east)} ${py(south)}`} role="group" aria-label={t.mapLabel} className="absolute inset-0 size-full p-4">
      {shapes.map((s) => (
        <path key={s.code} d={s.path} fill={s.code === provinceCode ? colors.selected : colors.land} stroke={colors.line} className="cursor-pointer hover:brightness-125" onClick={() => onSelectProvince(s.code)}>
          <title>{localize(getProvince(s.code).name)}</title>
        </path>
      ))}
      {clusters.map(({ x, y, items }) => {
        const [first] = items;
        const several = items.length > 1;
        const active = items.some((l) => l.id === selectedLocationId);
        const name = several ? `${localize(getProvince(first.provinceCode).name)} ${t.sites(items.length)}` : localize(first.name);
        const open = () => (several ? onSelectProvince(first.provinceCode) : onSelectLocation(first.id));
        return (
          <g
            key={first.id}
            role="button"
            tabIndex={0}
            aria-label={name}
            transform={`translate(${x} ${y})`}
            className="cursor-pointer"
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") open();
            }}
          >
            <circle r="26" fill="transparent" />
            <rect x="-8" y="-8" width="16" height="16" transform={`rotate(45) scale(${several ? 1.5 : 1})`} fill={active ? "#f2ebdc" : "#c19a53"} stroke="#0b1626" strokeWidth="2" />
            {several && (
              <text textAnchor="middle" dy="5" fontSize="15" fontWeight="600" fill="#0b1626">
                {items.length}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
