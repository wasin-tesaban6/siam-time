# เชื่อมฐานข้อมูล Supabase

เว็บทำงานได้โดยไม่ต้องมี Supabase (ใช้ข้อมูลใน `src/data`) เมื่อเชื่อมแล้วจะแก้ข้อมูลได้จากหน้า Supabase โดยไม่ต้อง deploy ใหม่

## ติดตั้งครั้งแรก

1. สร้างโปรเจกต์ที่ https://supabase.com
2. เปิด **SQL Editor** แล้วรันไฟล์ตามลำดับ
   1. `supabase/migrations/20261222000001_schema.sql`
   2. `supabase/migrations/20261222000002_security.sql`
   3. `supabase/migrations/20261222000003_catalog.sql`
   4. `supabase/seed.sql`
3. เปิด **Project Settings > API** แล้วคัดลอก Project URL กับ anon (publishable) key
4. ใน Vercel เปิดโปรเจกต์ siam-time > **Settings > Environment Variables** เพิ่ม `SUPABASE_URL` และ `SUPABASE_ANON_KEY` แล้วกด Redeploy

ห้ามใส่ `service_role` key ในเว็บหรือใน GitHub

## แก้ข้อมูล

- ใช้ **Table Editor** ของ Supabase ข้อมูลใหม่ขึ้นเว็บภายใน 10 นาที
- สถานที่ใหม่เริ่มเป็น `draft` เสมอ เปลี่ยนเป็น `published` ได้เมื่อมีแหล่งอ้างอิง ยุคสมัย และเหตุการณ์แล้ว
- แหล่งอ้างอิงของเหตุการณ์ต้องอยู่ใน `location_sources` ของสถานที่นั้นก่อน
- `supabase/seed.sql` เขียนทับข้อมูลสถานที่ที่มากับโค้ด อย่ารันซ้ำหลังแก้ข้อมูลใน Supabase แล้ว

## สิทธิ์

| ผู้ใช้ | อ่าน | เขียน |
| --- | --- | --- |
| ผู้ชมทั่วไป | เฉพาะที่เผยแพร่แล้ว | ไม่ได้ |
| ล็อกอินแต่ไม่ใช่ผู้แก้ไข | เฉพาะที่เผยแพร่แล้ว | ไม่ได้ |
| อยู่ในตาราง `editors` | ทั้งหมด | ได้ |

ตาราง `editors` แก้ได้จาก Supabase Dashboard เท่านั้น กฎทั้งหมดมีชุดทดสอบใน `tests/database.test.ts`
