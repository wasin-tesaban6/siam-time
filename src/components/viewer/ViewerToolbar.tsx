"use client";

import { getMessages } from "@/i18n";
import { Icon } from "./Icon";

interface Props {
  disabled: boolean;
  fullscreen: boolean;
  onZoom: (factor: number) => void;
  onReset: () => void;
  onFullscreen: () => void;
}

export function ViewerToolbar({ disabled, fullscreen, onZoom, onReset, onFullscreen }: Props) {
  const t = getMessages().viewer;
  const tools = [
    { label: t.zoomIn, path: "M12 5v14M5 12h14", action: () => onZoom(0.75) },
    { label: t.zoomOut, path: "M5 12h14", action: () => onZoom(1.33) },
    { label: t.reset, path: "M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5", action: onReset },
    {
      label: fullscreen ? t.exitFullscreen : t.fullscreen,
      path: fullscreen ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
      action: onFullscreen,
    },
  ];
  return (
    <div className="absolute right-3 top-3 flex flex-col border border-navy-line bg-navy">
      {tools.map((tool) => (
        <button key={tool.label} type="button" aria-label={tool.label} title={tool.label} disabled={disabled} onClick={tool.action} className="grid size-11 place-items-center border-b border-navy-line last:border-b-0 enabled:hover:text-gold disabled:text-stone-deep">
          <Icon path={tool.path} />
        </button>
      ))}
    </div>
  );
}
