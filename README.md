# SIAM TIME

แพลตฟอร์มสำรวจประวัติศาสตร์ไทยผ่านแผนที่ 77 จังหวัดและแบบจำลอง 3 มิติที่ย้อนเวลาได้
EXPLORE THE PAST. DISCOVER THAILAND.

เว็บจริง: https://siam-time.vercel.app
ความคืบหน้าและข้อจำกัด: [PROGRESS.md](PROGRESS.md)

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
| `npm test` | ทดสอบข้อมูล แผนที่ การค้นหา ฐานข้อมูล และ RLS |
| `npm run db:seed-file` | สร้าง `supabase/seed.sql` ใหม่จาก `src/data` |

push ขึ้น `main` แล้ว Vercel จะ deploy ให้อัตโนมัติ

## โครงสร้าง

```
src/
  app/                  หน้าเว็บ: / , /explore , /locations/[slug]
  components/
    landing/ layout/ ui/
    explorer/           แผนที่ MapLibre แผนที่ SVG สำรอง ค้นหา แผงข้อมูล
    location/           ลำดับเหตุการณ์ ภาพถ่าย
    viewer/             ฉาก 3 มิติ และ TIME RECONSTRUCTION ENGINE
  data/                 สถานที่ ยุค จังหวัด แหล่งอ้างอิง การเชื่อม Supabase
  i18n/                 ข้อความบนหน้าจอ
public/
  geo/                  ขอบเขตจังหวัด
  models/               โมเดล GLB รุ่นเต็ม รุ่นเบา (-lite) และภาพนิ่ง
blender/                สคริปต์สร้างโมเดลด้วย Blender
supabase/               โครงสร้างฐานข้อมูล RLS และข้อมูลเริ่มต้น
docs/                   คู่มือ Supabase และหลักฐานของแบบจำลอง
```

## ระบบ 3 มิติทำงานอย่างไร

- `useModels.ts` โหลดโมเดลปัจจุบันก่อน แล้วโหลดโมเดลอดีตเบื้องหลัง มือถือใช้รุ่นเบา
- `reconstruction.ts` ใส่แนวฟื้นฟูลงใน shader ชิ้นส่วนใหม่เลื่อนเข้าที่เป็นปูนดิบก่อน แล้วเปลี่ยนเป็นวัสดุจริง
- `Scene.tsx` คุมกล้อง แสง ฝุ่น และวาดสองช่วงเวลาพร้อมกันในโหมดเปรียบเทียบ
- `StillViewer.tsx` แสดงภาพนิ่งแทนเมื่ออุปกรณ์ไม่รองรับ WebGL หรือหน่วยความจำไม่พอ

## เพิ่มสถานที่

1. เพิ่มแหล่งอ้างอิงใน `src/data/sources.ts`
2. เพิ่มสถานที่ใน `src/data/locations/<จังหวัด>.ts` แล้วต่อท้ายใน `index.ts` ของโฟลเดอร์เดียวกัน ทุกเหตุการณ์ต้องมี `sourceIds` และ `confidence`
3. รัน `npm run db:seed-file` และ `npm test`

ถ้าเชื่อม Supabase แล้วให้เพิ่มผ่าน Supabase ตาม [docs/supabase.md](docs/supabase.md)

สถานที่ที่มีโมเดลต้องมีไฟล์ `site.glb`, `site-lite.glb` และภาพนิ่ง `.webp` ชื่อเดียวกับโมเดลในโฟลเดอร์เดียวกัน และกำหนดมุมกล้องกับระยะของฉากใน `src/components/viewer/staging.ts`

## เพิ่มภาษาอังกฤษ

สร้าง `src/i18n/en.ts` ให้ครบตามชนิด `Messages` แล้วเพิ่มใน `src/i18n/index.ts` ส่วนข้อมูลให้เติมช่อง `en`

## ที่มาของข้อมูลและภาพ

- ขอบเขตจังหวัด: Natural Earth 1:10m Admin 1 (สาธารณสมบัติ) ย่อรายละเอียดด้วย mapshaper ไม่ใช่แนวเขตทางกฎหมาย
- โมเดลและพื้นผิว: สร้างขึ้นใหม่ในโปรเจกต์นี้ทั้งหมด ดู [วัดมหาธาตุ](docs/reconstruction-mahathat.md) [วัดป่าสัก](docs/reconstruction-pa-sak.md) และ [อีก 9 แห่ง](docs/reconstruction-sites.md)
- ภาพถ่ายจาก Wikimedia Commons ต้องคงเครดิตไว้
  - วัดมหาธาตุ อยุธยา: Diego Delso, CC BY-SA 3.0
  - วัดมหาธาตุ สุโขทัย และวัดพระธาตุหริภุญชัย: Supanut Arunoprayote, CC BY 4.0
  - จังหวัดเชียงราย: Chainwit., Supanut Arunoprayote และ lopsura รายละเอียดอยู่ใน `src/data/locations/chiang-rai.ts`
