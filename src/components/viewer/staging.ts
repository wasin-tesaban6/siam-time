/** ระยะของฉากแต่ละสถานที่ หน่วยเป็นเมตร แกน x = ตะวันออก, y = สูง, z = ใต้ */
type Vector = [number, number, number];

interface View {
  target: Vector;
  /** ตำแหน่งกล้องเทียบกับจุดที่มอง */
  offset: Vector;
}

export interface Staging {
  present: View;
  past: View;
  /** กรอบที่เลื่อนจุดมองได้ [ต่ำสุด, สูงสุด] */
  pan: [Vector, Vector];
  distance: [number, number];
  /** ความสูงที่แนวฟื้นฟูต้องผ่าน เผื่อไว้ให้สีผิวเปลี่ยนครบก่อนจบ */
  frontMax: number;
  /** จุดกลางของฉากในแนวราบ ใช้วางเงาและฝุ่น */
  center: [number, number];
  shadowRadius: number;
  dust: { radius: number; narrowAt: number };
}

const mahathat: Staging = {
  present: { target: [0, 6, 0], offset: [61, 19, 47] },
  past: { target: [0, 21, 0], offset: [84, 14, 64] },
  pan: [[-45, 0.5, -45], [45, 45, 45]],
  distance: [12, 210],
  frontMax: 56,
  center: [0, 0],
  shadowRadius: 72,
  dust: { radius: 24, narrowAt: 42 },
};

const paSak: Staging = {
  present: { target: [8, 5, 0], offset: [-23, 6, 37] },
  past: { target: [11, 6.5, 0], offset: [-27, 7, 42] },
  pan: [[-14, 0.5, -16], [54, 16, 16]],
  distance: [14, 110],
  frontMax: 27,
  center: [20, 0],
  shadowRadius: 48,
  dust: { radius: 26, narrowAt: 30 },
};

/** ชื่อโฟลเดอร์ใน public/models */
const stagings: Record<string, Staging> = { mahathat, "pa-sak": paSak };

export function getStaging(modelUrl: string): Staging {
  return stagings[modelUrl.split("/").at(-2) ?? ""] ?? mahathat;
}
