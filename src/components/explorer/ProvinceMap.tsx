"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { Map as MapLibre, Marker, setWorkerUrl, type ExpressionSpecification, type LngLatBoundsLike } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { getProvince, provinces, type HistoricalLocation } from "@/data";
import { getMessages, localize } from "@/i18n";
import { clusterPoints, visibleLabels, type Cluster } from "./cluster";
import { colors, PROVINCES_URL, THAILAND_BOUNDS, type MapProps } from "./map-types";

setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

const LABEL_ZOOM = 6.6;
const SITE_NAME_ZOOM = 7.4;
const MAX_ZOOM = 14.5;
const CLUSTER_DISTANCE = 34;
const SOURCE = "provinces";
const motion = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900);
const fillColor = (selected: string): ExpressionSpecification => [
  "case",
  ["boolean", ["feature-state", "selected"], false], selected,
  ["boolean", ["feature-state", "hover"], false], colors.hover,
  ["boolean", ["feature-state", "hasSites"], false], colors.landWithSites,
  colors.land,
];
/** จอเล็กมีแผงข้อมูลบังครึ่งล่าง จึงเว้นที่ด้านล่างไว้ */
const mapPadding = (map: MapLibre, wide: number) =>
  window.matchMedia("(max-width: 63.99rem)").matches ? { top: 24, left: 24, right: 24, bottom: map.getContainer().clientHeight * 0.5 } : wide;

export default function ProvinceMap({ locations, selectedLocationId, provinceCode, onSelectLocation, onSelectProvince, onError }: MapProps & { onError: () => void }) {
  const t = getMessages().explorer;
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibre | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const handlers = useRef({ onSelectLocation, onSelectProvince, onError });

  useEffect(() => {
    handlers.current = { onSelectLocation, onSelectProvince, onError };
  });

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let instance: MapLibre;
    try {
      instance = new MapLibre({
        container: element,
        style: {
          version: 8,
          sources: { [SOURCE]: { type: "geojson", data: PROVINCES_URL, promoteId: "code" } },
          layers: [
            { id: "sea", type: "background", paint: { "background-color": colors.sea } },
            {
              id: "fill",
              type: "fill",
              source: SOURCE,
              paint: {
                // ซูมใกล้แล้วลดสีของจังหวัดที่เลือกลง ไม่ให้ทองเต็มจอ
                "fill-color": ["interpolate", ["linear"], ["zoom"], 9, fillColor(colors.selected), 11, fillColor(colors.landWithSites)],
              },
            },
            { id: "line", type: "line", source: SOURCE, paint: { "line-color": colors.line, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 8, 1.6] } },
            { id: "selected-line", type: "line", source: SOURCE, filter: ["==", ["get", "code"], ""], paint: { "line-color": colors.selectedLine, "line-width": 2 } },
          ],
        },
        bounds: THAILAND_BOUNDS as LngLatBoundsLike,
        fitBoundsOptions: { padding: 24 },
        maxBounds: [[88, 0], [115, 26]],
        minZoom: 3.5,
        maxZoom: MAX_ZOOM,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch {
      handlers.current.onError();
      return;
    }
    instance.touchZoomRotate.disableRotation();

    let ready = false;
    let hoverCode: string | null = null;
    const setHover = (code: string | null) => {
      if (code === hoverCode) return;
      if (hoverCode) instance.setFeatureState({ source: SOURCE, id: hoverCode }, { hover: false });
      if (code) instance.setFeatureState({ source: SOURCE, id: code }, { hover: true });
      hoverCode = code;
      instance.getCanvas().style.cursor = code ? "pointer" : "";
      setHovered(code);
    };
    const toggleLabels = () => element.classList.toggle("show-province-names", instance.getZoom() >= LABEL_ZOOM);

    instance.on("load", () => {
      ready = true;
      toggleLabels();
      setMap(instance);
    });
    instance.on("error", () => {
      if (!ready) handlers.current.onError();
    });
    instance.on("zoom", toggleLabels);
    instance.on("mousemove", "fill", (e) => setHover((e.features?.[0]?.properties.code as string) ?? null));
    instance.on("mouseleave", "fill", () => setHover(null));
    instance.on("click", "fill", (e) => {
      const code = e.features?.[0]?.properties.code as string | undefined;
      if (code) handlers.current.onSelectProvince(code);
    });

    const labels = provinces.map((p) => {
      const node = document.createElement("span");
      node.className = "province-name";
      node.textContent = localize(p.name);
      node.setAttribute("aria-hidden", "true");
      return new Marker({ element: node }).setLngLat(p.label).addTo(instance);
    });

    return () => {
      labels.forEach((l) => l.remove());
      instance.remove();
      setMap(null);
    };
  }, []);

  useEffect(() => {
    if (!map) return;
    const codes = [...new Set(locations.map((l) => l.provinceCode))];
    for (const id of codes) map.setFeatureState({ source: SOURCE, id }, { hasSites: true });
    return () => {
      if (map.getSource(SOURCE)) for (const id of codes) map.setFeatureState({ source: SOURCE, id }, { hasSites: false });
    };
  }, [map, locations]);

  // จุดสถานที่ จัดกลุ่มใหม่ทุกครั้งที่ระดับซูมเปลี่ยน
  useEffect(() => {
    if (!map) return;
    let markers: Marker[] = [];

    const openCluster = (cluster: Cluster<HistoricalLocation>) => {
      const { items } = cluster;
      const code = items[0].provinceCode;
      if (items.length === 1) return handlers.current.onSelectLocation(items[0].id);
      // กดกลุ่มครั้งแรกเปิดรายชื่อของจังหวัด กดอีกครั้งจึงซูมเข้าไปแยกจุด
      if (code !== provinceCode && items.every((l) => l.provinceCode === code)) return handlers.current.onSelectProvince(code);
      const lons = items.map((l) => l.longitude);
      const lats = items.map((l) => l.latitude);
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: mapPadding(map, 90), maxZoom: MAX_ZOOM, duration: motion() });
    };

    const draw = () => {
      const focused = document.activeElement?.closest<HTMLElement>(".site-marker")?.dataset.key;
      markers.forEach((m) => m.remove());
      const clusters = clusterPoints(locations, (l) => map.project([l.longitude, l.latitude]), CLUSTER_DISTANCE);
      const isActive = (c: Cluster<HistoricalLocation>) => c.items.some((l) => l.id === selectedLocationId);
      clusters.sort((a, b) => Number(isActive(b)) - Number(isActive(a)));
      const near = map.getZoom() >= SITE_NAME_ZOOM;
      const buttons = clusters.map((cluster) => {
        const { items } = cluster;
        const provinceNames = [...new Set(items.map((l) => localize(getProvince(l.provinceCode).name)))];
        const active = items.find((l) => l.id === selectedLocationId);
        const single = items.length === 1 ? items[0] : null;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "site-marker";
        button.dataset.key = items[0].id;
        button.setAttribute("aria-pressed", String(Boolean(active)));
        const dot = document.createElement("span");
        dot.className = "site-marker-dot";
        if (!single) dot.dataset.count = String(items.length);
        const label = document.createElement("span");
        label.className = "site-marker-name";
        const siteName = active ?? single;
        label.textContent = near && siteName ? localize(siteName.name) : near && provinceCode ? t.sites(items.length) : provinceNames.join(", ");
        button.setAttribute("aria-label", single ? [...new Set([...localize(single.name).split(" "), provinceNames[0]])].join(" ") : `${active ? `${localize(active.name)} ` : ""}${provinceNames.join(", ")} ${t.sites(items.length)}`);
        button.append(dot, label);
        button.addEventListener("click", (e) => {
          e.stopPropagation();
          openCluster(cluster);
        });
        return { button, label };
      });
      markers = buttons.map(({ button }, i) => new Marker({ element: button, anchor: "left", offset: [-22, 0] }).setLngLat(map.unproject([clusters[i].x, clusters[i].y])).addTo(map));
      const shown = visibleLabels(clusters.map(({ x, y }, i) => ({ x, y, width: buttons[i].label.offsetWidth })));
      buttons.forEach(({ button, label }, i) => {
        label.hidden = !shown[i];
        if (button.dataset.key === focused) button.focus({ preventScroll: true });
      });
    };

    draw();
    map.on("zoomend", draw);
    return () => {
      map.off("zoomend", draw);
      markers.forEach((m) => m.remove());
    };
  }, [map, locations, selectedLocationId, provinceCode, t]);

  // จังหวัดที่เลือก
  useEffect(() => {
    if (!map) return;
    map.setFilter("selected-line", ["==", ["get", "code"], provinceCode ?? ""]);
    if (provinceCode) map.setFeatureState({ source: SOURCE, id: provinceCode }, { selected: true });
    const bounds = provinceCode ? getProvince(provinceCode).bounds : THAILAND_BOUNDS;
    map.fitBounds(bounds as LngLatBoundsLike, {
      padding: provinceCode ? mapPadding(map, 90) : 24,
      maxZoom: 8.6,
      duration: motion(),
    });
    return () => {
      if (provinceCode && map.getSource(SOURCE)) map.setFeatureState({ source: SOURCE, id: provinceCode }, { selected: false });
    };
  }, [map, provinceCode]);

  // เลือกจากรายชื่อขณะซูมอยู่ที่อื่น ให้เลื่อนไปหาจุดนั้น
  useEffect(() => {
    const location = locations.find((l) => l.id === selectedLocationId);
    if (!map || !location || map.getZoom() < SITE_NAME_ZOOM) return;
    const center: [number, number] = [location.longitude, location.latitude];
    if (!map.getBounds().contains(center)) map.easeTo({ center, padding: mapPadding(map, 0), duration: motion() });
    // ทำเฉพาะตอนเปลี่ยนสถานที่ที่เลือก
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selectedLocationId]);

  const controls = [
    { label: t.zoomIn, path: "M12 5v14M5 12h14", action: () => map?.zoomIn({ duration: motion() / 3 }) },
    { label: t.zoomOut, path: "M5 12h14", action: () => map?.zoomOut({ duration: motion() / 3 }) },
    { label: t.resetView, path: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", action: () => map?.fitBounds(THAILAND_BOUNDS as LngLatBoundsLike, { padding: 24, duration: motion() }) },
  ];

  return (
    <div className="absolute inset-0">
      <div ref={container} role="region" aria-label={t.mapLabel} className="size-full" />
      {!map && <p className="absolute inset-0 grid place-items-center text-stone">{t.mapLoading}</p>}
      {hovered && (
        <p aria-hidden className="pointer-events-none absolute bottom-3 left-4 hidden bg-navy px-3 py-1 font-display text-lg text-cream lg:block">
          {localize(getProvince(hovered).name)}
        </p>
      )}
      <div className="absolute right-3 top-3 flex flex-col border border-navy-line bg-navy lg:right-5 lg:top-5">
        {controls.map((c) => (
          <button key={c.label} type="button" aria-label={c.label} title={c.label} onClick={c.action} disabled={!map} className="grid size-11 place-items-center border-b border-navy-line text-cream last:border-b-0 hover:text-gold">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d={c.path} />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
