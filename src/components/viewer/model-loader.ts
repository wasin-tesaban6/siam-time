import type { Group } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

/** ดาวน์โหลด GLB พร้อมรายงานความคืบหน้า 0-1 (null เมื่อเซิร์ฟเวอร์ไม่บอกขนาดไฟล์) */
export async function loadModel(url: string, signal: AbortSignal, onProgress: (ratio: number | null) => void): Promise<Group> {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
  const total = response.headers.has("content-encoding") ? 0 : Number(response.headers.get("content-length"));
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (const reader = response.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress(total ? Math.min(received / total, 1) : null);
  }
  const buffer = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.length;
  }
  const { scene } = await loader.parseAsync(buffer.buffer, "");
  signal.throwIfAborted();
  return scene;
}
