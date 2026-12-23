import { describe, expect, it } from "vitest";
import { clusterPoints, visibleLabels } from "@/components/explorer/cluster";

const same = <T,>(p: T) => p;

describe("จุดบนแผนที่", () => {
  it("รวมจุดที่ใกล้กันและคงทุกจุดไว้", () => {
    const points = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 200, y: 0 }, { x: 5, y: 8 }];
    const clusters = clusterPoints(points, same, 30);
    expect(clusters.map((c) => c.items.length).sort()).toEqual([1, 3]);
    expect(clusters.flatMap((c) => c.items)).toHaveLength(4);
  });

  it("หลังรวมแล้วไม่มีจุดใดใกล้กันกว่าระยะที่กำหนด", () => {
    const points = Array.from({ length: 60 }, (_, i) => ({ x: (i * 37) % 211, y: (i * 53) % 197 }));
    const clusters = clusterPoints(points, same, 34);
    for (const a of clusters) for (const b of clusters) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(34);
  });

  it("ซ่อนป้ายที่ทับจุดหรือป้ายอื่น", () => {
    expect(visibleLabels([{ x: 0, y: 0, width: 100 }, { x: 60, y: 0, width: 100 }, { x: 0, y: 200, width: 100 }])).toEqual([false, true, true]);
    expect(visibleLabels([{ x: 0, y: 0, width: 100 }, { x: 5, y: 26, width: 100 }])).toEqual([true, false]);
  });
});
