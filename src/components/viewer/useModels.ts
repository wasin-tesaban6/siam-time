"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Object3D } from "three";
import type { ModelState } from "@/data";
import { loadModel } from "./model-loader";
import { disposeModel, prepareModel, prepareSite, type SharedUniforms } from "./reconstruction";
import type { LoadedState } from "./Scene";

interface Options {
  models: ModelState[];
  siteUrl: string;
  lite: boolean;
  /** โหลดโมเดลอดีตล่วงหน้าหลังโมเดลแรกพร้อม */
  preload: boolean;
  firstId: string;
}

/** โหลดโมเดลทีละช่วงเวลา: ปัจจุบันก่อน แล้วจึงอดีต */
export function useModels({ models, siteUrl, lite, preload, firstId }: Options) {
  const [shared] = useState<SharedUniforms>(() => ({ uFront: { value: 0 } }));
  const [site, setSite] = useState<Object3D | null>(null);
  const [states, setStates] = useState<LoadedState[]>([]);
  const [progress, setProgress] = useState<Record<string, number | null>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const jobs = useRef(new Map<string, AbortController>());

  const request = useCallback(
    (key: string, url: string, onLoad: (root: Object3D) => void) => {
      if (jobs.current.has(key)) return;
      const controller = new AbortController();
      jobs.current.set(key, controller);
      setFailed((f) => (f === key ? null : f));
      setProgress((p) => ({ ...p, [key]: 0 }));
      let shown = 0;
      loadModel(url, controller.signal, (ratio) => {
        if (ratio !== null && ratio - shown < 0.04 && ratio < 1) return;
        shown = ratio ?? 0;
        setProgress((p) => ({ ...p, [key]: ratio }));
      })
        .then(onLoad)
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          console.error("[viewer]", error);
          jobs.current.delete(key);
          setFailed(key);
        });
    },
    [],
  );

  const load = useCallback(
    (id: string) => {
      const model = models.find((m) => m.id === id);
      if (!model) return;
      request(id, lite ? model.liteUrl : model.url, (root) => {
        const uniforms = prepareModel(root, shared);
        root.visible = false;
        setStates((all) => [...all, { id, historical: model.kind === "historical", root, uniforms }]);
      });
    },
    [models, lite, request, shared],
  );

  const loadSite = useCallback(() => {
    request("site", siteUrl, (root) => {
      prepareSite(root);
      setSite(root);
    });
  }, [request, siteUrl]);

  useEffect(() => {
    const active = jobs.current;
    loadSite();
    load(firstId);
    return () => {
      active.forEach((c) => c.abort());
      active.clear();
    };
  }, [load, loadSite, firstId]);

  const ready = site !== null && states.some((s) => s.id === firstId);
  useEffect(() => {
    if (!ready || !preload) return;
    const timer = setTimeout(() => models.forEach((m) => load(m.id)), 1200);
    return () => clearTimeout(timer);
  }, [ready, preload, models, load]);

  // คืนหน่วยความจำ GPU เมื่อออกจากหน้า
  const latest = useRef<Object3D[]>([]);
  useEffect(() => {
    latest.current = [...states.map((s) => s.root), ...(site ? [site] : [])];
  }, [states, site]);
  useEffect(() => () => latest.current.forEach(disposeModel), []);

  const retry = useCallback(() => {
    if (failed === "site") loadSite();
    else if (failed) load(failed);
  }, [failed, load, loadSite]);

  return { shared, site, states, progress, failed, ready, load, retry };
}
