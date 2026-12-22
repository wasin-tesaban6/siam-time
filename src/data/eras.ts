import type { Era } from "./types";

/** ปี ค.ศ. จากแหล่งอ้างอิงแปลงเป็น พ.ศ. ด้วยการบวก 543 */
export const eras: Era[] = [
  {
    id: "hariphunchai",
    name: { th: "หริภุญชัย", en: "Hariphunchai" },
    period: "ราวพุทธศตวรรษที่ 17 ถึงต้นพุทธศตวรรษที่ 19",
    startBE: 1601,
    endBE: 1835,
    approximate: true,
    description: {
      th: "เมืองโบราณที่มีศูนย์กลางอยู่ที่ลำพูน พระเจ้าอาทิตยราชทรงสถาปนาพระธาตุหริภุญชัยในช่วงนี้ ก่อนที่พญามังรายจะเข้ายึดเมือง แหล่งข้อมูลให้ปีที่ยึดเมืองไม่ตรงกัน",
    },
    sourceIds: ["payap-hariphunchai", "wiki-mangrai"],
  },
  {
    id: "sukhothai",
    name: { th: "สุโขทัย", en: "Sukhothai" },
    period: "ราวพุทธศตวรรษที่ 18 ถึงราว พ.ศ. 1893",
    startBE: 1701,
    endBE: 1893,
    approximate: true,
    description: {
      th: "วัดมหาธาตุกลางเมืองสุโขทัยมีอายุราวพุทธศตวรรษที่ 18 ปลายแถบเวลาอ้างอิงปีที่กรุงศรีอยุธยาขึ้นเป็นราชธานีถัดจากสุโขทัยตามคำบรรยายของ UNESCO ไม่ใช่ปีที่เมืองสิ้นสุดลง",
    },
    sourceIds: ["fad-sukhothai", "unesco-ayutthaya"],
  },
  {
    id: "lanna",
    name: { th: "ล้านนา", en: "Lanna" },
    period: "พ.ศ. 1839 ถึง พ.ศ. 2101",
    startBE: 1839,
    endBE: 2101,
    approximate: true,
    description: {
      th: "นับจากปีที่พญามังรายสร้างเมืองเชียงใหม่เป็นศูนย์กลางของล้านนา ในช่วงนี้พระเจ้าติโลกราชทรงบูรณะพระธาตุหริภุญชัยจนมีรูปทรงอย่างที่เห็นในปัจจุบัน",
    },
    sourceIds: ["unesco-chiangmai", "wiki-mangrai", "payap-hariphunchai"],
  },
  {
    id: "ayutthaya",
    name: { th: "อยุธยา", en: "Ayutthaya" },
    period: "พ.ศ. 1893 ถึง พ.ศ. 2310",
    startBE: 1893,
    endBE: 2310,
    approximate: false,
    description: {
      th: "ราชธานีบนเกาะที่มีแม่น้ำสามสายล้อมรอบ เป็นศูนย์กลางการค้าและการทูตนานาชาติ จนถูกกองทัพพม่าเผาทำลายใน พ.ศ. 2310",
    },
    sourceIds: ["unesco-ayutthaya", "unesco-silkroad"],
  },
];
