export interface Point {
  x: number;
  y: number;
}

export interface Cluster<T> extends Point {
  items: T[];
}

/** รวมจุดที่ใกล้กันกว่าระยะที่กำหนด เพื่อไม่ให้ปุ่มบนแผนที่ซ้อนกัน */
export function clusterPoints<T>(items: T[], project: (item: T) => Point, distance: number): Cluster<T>[] {
  const clusters: Cluster<T>[] = items.map((item) => ({ ...project(item), items: [item] }));
  for (;;) {
    let nearest: [number, number] | null = null;
    let shortest = distance;
    for (let i = 0; i < clusters.length; i++)
      for (let j = i + 1; j < clusters.length; j++) {
        const gap = Math.hypot(clusters[i].x - clusters[j].x, clusters[i].y - clusters[j].y);
        if (gap < shortest) {
          shortest = gap;
          nearest = [i, j];
        }
      }
    if (!nearest) return clusters;
    const [a, b] = nearest.map((i) => clusters[i]);
    const n = a.items.length + b.items.length;
    const mean = (p: number, q: number) => (p * a.items.length + q * b.items.length) / n;
    clusters[nearest[0]] = { x: mean(a.x, b.x), y: mean(a.y, b.y), items: [...a.items, ...b.items] };
    clusters.splice(nearest[1], 1);
  }
}

interface Labelled extends Point {
  /** ความกว้างป้ายชื่อเป็นพิกเซล */
  width: number;
}

/** เลือกป้ายชื่อที่แสดงได้โดยไม่ทับปุ่มหรือป้ายอื่น ตัวที่อยู่ก่อนได้สิทธิ์ก่อน */
export function visibleLabels(points: Labelled[]): boolean[] {
  const LABEL_X = 16;
  const HALF_HEIGHT = 14;
  const DOT = 11;
  const placed: Labelled[] = [];
  return points.map((p) => {
    const hitsDot = points.some((q) => q !== p && q.x + DOT > p.x + LABEL_X && q.x - DOT < p.x + LABEL_X + p.width && Math.abs(q.y - p.y) < HALF_HEIGHT + DOT);
    const hitsLabel = placed.some((q) => Math.abs(q.y - p.y) < HALF_HEIGHT * 2 && q.x < p.x + p.width && p.x < q.x + q.width);
    const visible = !hitsDot && !hitsLabel;
    if (visible) placed.push(p);
    return visible;
  });
}
