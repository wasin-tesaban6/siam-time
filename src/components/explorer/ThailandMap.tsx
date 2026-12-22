"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { getMessages } from "@/i18n";
import type { MapProps } from "./map-types";
import { ProvinceMapFallback } from "./ProvinceMapFallback";

const ProvinceMap = dynamic(() => import("./ProvinceMap"), {
  ssr: false,
  loading: () => <p className="absolute inset-0 grid place-items-center text-stone">{getMessages().explorer.mapLoading}</p>,
});

export function ThailandMap(props: MapProps) {
  const [failed, setFailed] = useState(false);
  return failed ? <ProvinceMapFallback {...props} /> : <ProvinceMap {...props} onError={() => setFailed(true)} />;
}
