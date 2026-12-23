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
  /** มุมมองเฉพาะช่วงเวลาที่ขนาดต่างจากช่วงอื่นมาก ใช้ id ของโมเดล */
  views?: Record<string, View>;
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

interface Setup {
  /** จุดที่มอง [ตะวันออก, เหนือ] ตามแกนของแบบใน Blender */
  center: [number, number];
  /** ทิศของกล้อง องศาทวนเข็มจากทิศตะวันออก */
  angle: number;
  /** ความสูงของสิ่งก่อสร้างที่สูงที่สุด */
  height: number;
  /** รัศมีของพื้นที่ที่มีอาคาร */
  radius: number;
  distance: number;
  lookAt: number;
  rise?: number;
}

function view({ center: [x, y], angle, distance, lookAt, rise = 0.17 }: Pick<Setup, "center" | "angle" | "distance" | "lookAt" | "rise">): View {
  const a = (angle * Math.PI) / 180;
  return { target: [x, lookAt, -y], offset: [distance * Math.cos(a), distance * rise, -distance * Math.sin(a)] };
}

function stage(setup: Setup, views?: Staging["views"]): Staging {
  const { center, height, radius, distance } = setup;
  const [x, z] = [center[0], -center[1]];
  return {
    present: view(setup),
    past: view(setup),
    views,
    pan: [[x - radius, 0.5, z - radius], [x + radius, Math.max(height, 8), z + radius]],
    distance: [Math.max(5, Math.min(distance, ...Object.values(views ?? {}).map((v) => Math.hypot(...v.offset))) * 0.4), distance * 2.4],
    frontMax: height + 11,
    center: [x, z],
    shadowRadius: radius * 1.25,
    dust: { radius: radius * 0.6, narrowAt: height * 1.6 },
  };
}

/** ชื่อโฟลเดอร์ใน public/models */
const stagings: Record<string, Staging> = {
  mahathat,
  "pa-sak": paSak,
  "chedi-luang": stage({ center: [13, 0], angle: 235, height: 36, radius: 44, distance: 76, lookAt: 14 }),
  "chiang-saen-city": stage({ center: [0, 4], angle: 68, height: 6, radius: 40, distance: 48, lookAt: 3, rise: 0.26 }),
  "chom-kitti": stage({ center: [3, 0], angle: 235, height: 13, radius: 18, distance: 29, lookAt: 5.4 }),
  "doi-tung": stage({ center: [-1, 0], angle: 330, height: 9, radius: 20, distance: 21, lookAt: 3.4 }),
  "phra-kaew": stage({ center: [9, 0], angle: 235, height: 21, radius: 28, distance: 50, lookAt: 8 }),
  "phra-sing": stage(
    { center: [0, 0], angle: 335, height: 13, radius: 28, distance: 50, lookAt: 4.5 },
    { "phra-sing-lanna": view({ center: [1, 0], angle: 285, distance: 40, lookAt: 4.5 }) },
  ),
  "chom-thong": stage({ center: [-5, 0], angle: 300, height: 14, radius: 24, distance: 34, lookAt: 6 }),
  "sukhothai-mahathat": stage({ center: [12, 0], angle: 238, height: 24, radius: 54, distance: 80, lookAt: 8 }),
  hariphunchai: stage(
    { center: [16, 0], angle: 235, height: 46, radius: 50, distance: 102, lookAt: 18 },
    { "hariphunchai-first": view({ center: [0, 0], angle: 235, distance: 19, lookAt: 2.6, rise: 0.2 }) },
  ),
};

export function getStaging(modelUrl: string): Staging {
  return stagings[modelUrl.split("/").at(-2) ?? ""] ?? mahathat;
}
