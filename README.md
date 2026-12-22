# SIAM TIME

แพลตฟอร์มสำรวจประวัติศาสตร์ไทยผ่านแผนที่และแบบจำลอง 3 มิติ
EXPLORE THE PAST. DISCOVER THAILAND.

สถานะปัจจุบัน: **จบ Phase 1 (Foundation และ UI)** ดูรายละเอียดใน [PROGRESS.md](PROGRESS.md)

## เริ่มใช้งาน

ต้องมี Node.js 20.9 ขึ้นไป

```bash
npm install
npm run dev        # http://localhost:3000
```

| คำสั่ง | ใช้ทำอะไร |
| --- | --- |
| `npm run build` | สร้างเวอร์ชันใช้งานจริง |
| `npm start` | เปิดเวอร์ชันที่ build แล้ว |
| `npm run typecheck` | ตรวจ TypeScript |
| `npm run lint` | ตรวจรูปแบบโค้ด |
| `npm test` | ทดสอบข้อมูลและระบบค้นหา |

Phase 1 ยังไม่ใช้ Environment Variables

## โครงสร้าง

```
src/
  app/                     หน้าเว็บ: / , /explore , /locations/[slug]
  components/
    layout/                โลโก้ เมนู ส่วนท้าย
    landing/               ส่วนต่าง ๆ ของหน้าแรก
    explorer/              หน้าสำรวจ แผงข้อมูล และ bottom sheet
    location/              หน้าสถานที่
    ui/                    ภาพ เครดิตภาพ ระดับความเชื่อมั่น
  data/                    สถานที่ ยุคสมัย แหล่งอ้างอิง และชนิดข้อมูล
  i18n/                    ข้อความบนหน้าจอ
tests/                     ชุดทดสอบ
```

## เพิ่มหรือแก้ข้อมูล

1. เพิ่มแหล่งอ้างอิงใน `src/data/sources.ts`
2. เพิ่มสถานที่ใน `src/data/locations.ts` ทุกเหตุการณ์ต้องมี `sourceIds` และ `confidence`
3. รัน `npm test` ถ้าเหตุการณ์ใดไม่มีแหล่งอ้างอิง ชุดทดสอบจะไม่ผ่าน

ระดับความเชื่อมั่น

- `VERIFIED` มีหลักฐานหรือแหล่งอ้างอิงสนับสนุนชัดเจน
- `RECONSTRUCTED` ประกอบขึ้นจากหลักฐานและการศึกษาทางวิชาการ
- `INTERPRETATIVE` เป็นการตีความ หรือแหล่งข้อมูลยังไม่ตรงกัน

## เพิ่มภาษาอังกฤษ

สร้าง `src/i18n/en.ts` ให้ครบตามชนิด `Messages` แล้วเพิ่มใน `src/i18n/index.ts` ส่วนข้อมูลให้เติมช่อง `en`

## ภาพถ่าย

ภาพมาจาก Wikimedia Commons และโหลดจากเซิร์ฟเวอร์ของ Wikimedia โดยตรง ต้องคงเครดิตผู้ถ่ายและสัญญาอนุญาตไว้

- วัดมหาธาตุ อยุธยา: Diego Delso, CC BY-SA 3.0
- วัดมหาธาตุ สุโขทัย: Supanut Arunoprayote, CC BY 4.0
- วัดพระธาตุหริภุญชัย: Supanut Arunoprayote, CC BY 4.0
