// คัดลอก worker ของ MapLibre ไปไว้ใน public เพื่อโหลดจากโดเมนเดียวกับเว็บ
import { copyFile, mkdir } from "node:fs/promises";

const from = new URL("../node_modules/maplibre-gl/dist/", import.meta.url);
const to = new URL("../public/maplibre/", import.meta.url);
await mkdir(to, { recursive: true });
for (const file of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) await copyFile(new URL(file, from), new URL(file, to));
