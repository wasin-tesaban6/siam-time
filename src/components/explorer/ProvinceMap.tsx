"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { Map as MapLibre, Marker, setWorkerUrl, type LngLatBoundsLike } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { getProvince, provinces } from "@/data";
import { getMessages, localize } from "@/i18n";
import { colors, PROVINCES_URL, THAILAND_BOUNDS, type MapProps } from "./map-types";

setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

const LABEL_ZOOM = 6.6;
const SOURCE = "provinces";
const motion = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900);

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
                "fill-color": [
                  "case",
                  ["boolean", ["feature-state", "selected"], false], colors.selected,
                  ["boolean", ["feature-state", "hover"], false], colors.hover,
                  ["boolean", ["feature-state", "hasSites"], false], colors.landWithSites,
                  colors.land,
                ],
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
        maxZoom: 11,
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

  // จุดสถานที่
  useEffect(() => {
    if (!map) return;
    const markers = locations.map((l) => {
      const button = document.createElement("button");
      const active = l.id === selectedLocationId;
      button.type = "button";
      button.className = "site-marker";
      button.setAttribute("aria-label", `${localize(l.name)} ${localize(getProvince(l.provinceCode).name)}`);
      button.setAttribute("aria-pressed", String(active));
      button.innerHTML = '<span class="site-marker-dot"></span>';
      const label = document.createElement("span");
      label.className = "site-marker-name";
      label.textContent = localize(getProvince(l.provinceCode).name);
      button.append(label);
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        handlers.current.onSelectLocation(l.id);
      });
      return new Marker({ element: button, anchor: "left", offset: [-22, 0] }).setLngLat([l.longitude, l.latitude]).addTo(map);
    });
    const codes = [...new Set(locations.map((l) => l.provinceCode))];
    for (const id of codes) map.setFeatureState({ source: SOURCE, id }, { hasSites: true });
    return () => {
      markers.forEach((m) => m.remove());
      if (map.getSource(SOURCE)) for (const id of codes) map.setFeatureState({ source: SOURCE, id }, { hasSites: false });
    };
  }, [map, locations, selectedLocationId]);

  // จังหวัดที่เลือก
  useEffect(() => {
    if (!map) return;
    map.setFilter("selected-line", ["==", ["get", "code"], provinceCode ?? ""]);
    if (provinceCode) map.setFeatureState({ source: SOURCE, id: provinceCode }, { selected: true });
    const mobile = window.matchMedia("(max-width: 63.99rem)").matches;
    const bounds = provinceCode ? getProvince(provinceCode).bounds : THAILAND_BOUNDS;
    map.fitBounds(bounds as LngLatBoundsLike, {
      padding: provinceCode ? (mobile ? { top: 24, left: 24, right: 24, bottom: map.getContainer().clientHeight * 0.5 } : 90) : 24,
      maxZoom: 8.6,
      duration: motion(),
    });
    return () => {
      if (provinceCode && map.getSource(SOURCE)) map.setFeatureState({ source: SOURCE, id: provinceCode }, { selected: false });
    };
  }, [map, provinceCode]);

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
