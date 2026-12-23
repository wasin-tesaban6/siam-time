"use client";

import { Canvas } from "@react-three/fiber";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { ModelState, Source } from "@/data";
import { getMessages } from "@/i18n";
import { detectCapabilities } from "./capabilities";
import { Icon } from "./Icon";
import { Scene, type SceneHandle } from "./Scene";
import { getStaging } from "./staging";
import { StateDescription } from "./StateDescription";
import { StillViewer } from "./StillViewer";
import { TimeAxis } from "./TimeAxis";
import { useModels } from "./useModels";
import { ViewerToolbar } from "./ViewerToolbar";

interface Props {
  name: string;
  models: ModelState[];
  sources: Source[];
  siteUrl: string;
  siteLiteUrl: string;
}

class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const subscribeFullscreen = (notify: () => void) => {
  document.addEventListener("fullscreenchange", notify);
  return () => document.removeEventListener("fullscreenchange", notify);
};

function Viewer({ name, models, sources, siteUrl, siteLiteUrl }: Props) {
  const t = getMessages().viewer;
  const [device] = useState(detectCapabilities);
  const [contextLost, setContextLost] = useState(false);
  const current = models.find((m) => m.kind === "current") ?? models[models.length - 1];
  const historicals = models.filter((m) => m.kind === "historical");

  const [selectedId, setSelectedId] = useState(current.id);
  const [settledId, setSettledId] = useState(current.id);
  const [lastPastId, setLastPastId] = useState(historicals.at(-1)?.id ?? null);
  const [comparing, setComparing] = useState(false);
  const [split, setSplit] = useState(0.5);
  const splitRef = useRef(0.5);
  const sceneRef = useRef<SceneHandle>(null);
  const frame = useRef<HTMLDivElement>(null);
  const invalidateRef = useRef<() => void>(() => {});

  const nativeFullscreen = useSyncExternalStore(subscribeFullscreen, () => document.fullscreenElement === frame.current && frame.current !== null, () => false);
  const [expanded, setExpanded] = useState(false);
  const fullscreen = nativeFullscreen || expanded;

  const { shared, site, states, progress, failed, ready, load, retry } = useModels({
    models,
    siteUrl: device.lite ? siteLiteUrl : siteUrl,
    lite: device.lite,
    preload: !device.saveData,
    firstId: current.id,
  });

  const selected = models.find((m) => m.id === selectedId) ?? current;
  const isLoaded = (id: string) => states.some((s) => s.id === id);
  const waitingId = !ready ? current.id : !isLoaded(selectedId) ? selectedId : comparing && lastPastId && !isLoaded(lastPastId) ? lastPastId : null;
  const travelling = ready && isLoaded(selectedId) && settledId !== selectedId;
  const canCompare = comparing && ready && lastPastId !== null && isLoaded(lastPastId) && isLoaded(current.id);

  const select = (id: string) => {
    if (id === selectedId || travelling) return;
    load(id);
    setComparing(false);
    setSelectedId(id);
    if (models.find((m) => m.id === id)?.kind === "historical") setLastPastId(id);
  };

  const travel = () => select(selected.kind === "current" ? (lastPastId ?? selectedId) : current.id);

  const toggleCompare = () => {
    if (!comparing && lastPastId) load(lastPastId);
    setComparing((v) => !v);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (expanded) setExpanded(false);
    // iPhone ไม่รองรับ Fullscreen API จึงขยายด้วย CSS แทน
    else if (frame.current?.requestFullscreen) frame.current.requestFullscreen().catch(() => setExpanded(true));
    else setExpanded(true);
  };

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  const updateSplit = useCallback((value: number) => {
    const next = Math.min(1, Math.max(0, value));
    splitRef.current = next;
    setSplit(next);
    invalidateRef.current();
  }, []);

  const dragSplit = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = frame.current?.getBoundingClientRect();
    if (box) updateSplit((e.clientX - box.left) / box.width);
  };

  const onStageKey = (e: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => sceneRef.current?.orbit(-0.15, 0),
      ArrowRight: () => sceneRef.current?.orbit(0.15, 0),
      ArrowUp: () => sceneRef.current?.orbit(0, -0.1),
      ArrowDown: () => sceneRef.current?.orbit(0, 0.1),
      "+": () => sceneRef.current?.zoom(0.8),
      "=": () => sceneRef.current?.zoom(0.8),
      "-": () => sceneRef.current?.zoom(1.25),
    };
    if (!actions[e.key]) return;
    e.preventDefault();
    actions[e.key]();
  };

  if (!device.webgl || contextLost) return <StillViewer models={models} sources={sources} />;

  const loadingRatio = waitingId ? progress[waitingId] : undefined;

  return (
    <section aria-label={t.label(name)} className="bg-navy text-cream">
      <div ref={frame} className={`flex flex-col bg-navy ${expanded ? "fixed inset-0 z-50" : ""}`}>
        <div className={`relative overflow-hidden ${fullscreen ? "min-h-0 flex-1" : "h-[58svh] min-h-80 md:h-[70svh]"}`}>
          <div
            role="application"
            aria-label={t.stage(name)}
            aria-describedby="viewer-help"
            tabIndex={0}
            onKeyDown={onStageKey}
            className="absolute inset-0 cursor-grab focus-visible:-outline-offset-4 active:cursor-grabbing"
          >
            {site && ready && (
              <Canvas
                frameloop="demand"
                shadows={device.lite ? false : "percentage"}
                dpr={device.lite ? [1, 1.5] : [1, 2]}
                camera={{ fov: 36, near: 0.5, far: 1800, position: [61, 25, 47] }}
                gl={{ antialias: true, powerPreference: "high-performance" }}
                onCreated={({ gl, invalidate }) => {
                  invalidateRef.current = invalidate;
                  gl.domElement.addEventListener("webglcontextlost", (e) => {
                    e.preventDefault();
                    if (gl.domElement.isConnected) setContextLost(true);
                  });
                }}
              >
                <Scene
                  ref={sceneRef}
                  site={site}
                  states={states}
                  shared={shared}
                  staging={getStaging(current.url)}
                  targetId={isLoaded(selectedId) ? selectedId : settledId}
                  compare={canCompare && lastPastId ? { currentId: current.id, historicalId: lastPastId } : null}
                  splitRef={splitRef}
                  lite={device.lite}
                  reducedMotion={device.reducedMotion}
                  onSettled={setSettledId}
                />
              </Canvas>
            )}
          </div>

          {canCompare && (
            <>
              <span className="pointer-events-none absolute left-3 top-3 bg-navy px-3 py-1 text-sm">{t.presentDay}</span>
              <span className="pointer-events-none absolute right-16 top-3 bg-navy px-3 py-1 text-sm">{t.reconstruction}</span>
              <div
                role="slider"
                tabIndex={0}
                aria-label={t.compareSlider}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(split * 100)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft") updateSplit(split - 0.05);
                  if (e.key === "ArrowRight") updateSplit(split + 0.05);
                }}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={dragSplit}
                className="absolute inset-y-0 w-11 -translate-x-1/2 cursor-ew-resize touch-none"
                style={{ left: `${split * 100}%` }}
              >
                <span aria-hidden className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-cream" />
                <span aria-hidden className="absolute left-1/2 top-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-cream text-navy">
                  <Icon path="M9 7l-5 5 5 5M15 7l5 5-5 5" />
                </span>
              </div>
            </>
          )}

          <ViewerToolbar
            disabled={!ready}
            fullscreen={fullscreen}
            onZoom={(factor) => sceneRef.current?.zoom(factor)}
            onReset={() => sceneRef.current?.resetCamera()}
            onFullscreen={toggleFullscreen}
          />

          <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">
            {failed ? (
              <div className="pointer-events-auto flex flex-wrap items-center gap-4 bg-navy px-4 py-2">
                <span>{t.loadError}</span>
                <button type="button" onClick={retry} className="min-h-11 text-gold underline underline-offset-8">
                  {getMessages().errors.retry}
                </button>
              </div>
            ) : waitingId ? (
              <div className="w-64 bg-navy px-4 py-3 text-center text-sm">
                {t.loading}
                <progress aria-label={t.loading} max={1} value={loadingRatio ?? undefined} className="viewer-progress mt-2 block h-1 w-full" />
              </div>
            ) : null}
          </div>
        </div>

        <div className="shell grid gap-5 py-5 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
          <TimeAxis models={models} selectedId={selectedId} disabled={travelling || !ready} onSelect={select} />
          <div className="flex gap-3">
            <button type="button" onClick={travel} disabled={!ready || travelling || !lastPastId} className="min-h-12 flex-1 whitespace-nowrap bg-gold px-4 font-medium sm:px-6 text-navy enabled:hover:bg-cream disabled:bg-navy-line disabled:text-stone lg:flex-none">
              {travelling ? t.travelling : selected.kind === "current" ? t.timeTravel : t.returnToPresent}
            </button>
            <button type="button" aria-pressed={comparing} onClick={toggleCompare} disabled={!ready || travelling || !lastPastId} className={`min-h-12 whitespace-nowrap border px-4 sm:px-5 disabled:border-navy-line disabled:text-stone ${comparing ? "border-gold text-gold" : "border-cream/60 enabled:hover:border-gold enabled:hover:text-gold"}`}>
              {comparing ? t.stopCompare : t.compare}
            </button>
          </div>
        </div>
      </div>
      <StateDescription model={canCompare && lastPastId ? (models.find((m) => m.id === lastPastId) ?? selected) : selected} sources={sources} help />
    </section>
  );
}

export default function HistoricalViewer(props: Props) {
  return (
    <ErrorBoundary fallback={<StillViewer models={props.models} sources={props.sources} />}>
      <Viewer {...props} />
    </ErrorBoundary>
  );
}
