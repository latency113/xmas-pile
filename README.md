# XMAS PILE 🎄

เว็บคริสต์มาสสไตล์ **8-bit** ที่ทุกคนช่วยกันเอาของขวัญมาประดับต้นคริสต์มาสตรงกลางจอ
กรอกชื่อ เลือกของขวัญ แล้ว**ลากหรือแตะนำไปวางบนต้นไม้หรือบนหิมะเอง**ได้ทุกจุด
ของขวัญมีทั้งถุงเท้า เครื่องประดับ ตุ๊กตา ลูกกวาด หนังสือ แก้วโกโก้ และอื่นๆ — วางแล้วขึ้นทันทีสำหรับทุกคนที่เปิดเว็บอยู่

สร้างด้วย **Next.js 16 (App Router) + Supabase (Postgres + Realtime)** ไม่มี UI library
ภาพทั้งหมดเป็น pixel art ที่วาดจาก grid ในโค้ด (SVG) ไม่มีไฟล์รูป

## เริ่มใช้งานเร็ว (โหมดตัวอย่าง)

```bash
npm install
npm run dev
```

เปิด http://localhost:3000 ได้เลย — ถ้ายังไม่ใส่ค่า Supabase เว็บจะรันใน **โหมด DEMO**
ของขวัญจะถูกเก็บใน `localStorage` ของเครื่องนั้น (มีของขวัญตัวอย่างให้ดู 7 ชิ้นใต้ต้น + 2 ชิ้นบนต้น)
เหมาะสำหรับดูหน้าตา/แก้ดีไซน์ก่อนต่อฐานข้อมูลจริง

## ต่อ Supabase (ให้ทุกคนวางของขวัญร่วมกันได้จริง)

1. สร้างโปรเจกต์ที่ https://supabase.com
2. ไปที่ **SQL Editor** แล้วรันไฟล์ใน `supabase/migrations/` ตามลำดับ (หรือใช้ `supabase db push`):
   - `20261219000000_init.sql` — สร้างตาราง `gifts`, เปิด RLS, สร้างฟังก์ชัน `add_gift`, เปิด Realtime
   - `20261219000100_tree_placements.sql` — เพิ่มคอลัมน์ `place` (`ground` / `tree`) และให้ `add_gift` รับที่วางของขวัญ
   - `20261219000200_manual_placement.sql` — เพิ่มคอลัมน์ `x`, `y` (พิกัดที่ผู้ใช้วางเอง) และให้ `add_gift` รับพิกัด
3. (ไม่บังคับ) รัน `supabase/seed.sql` เพื่อใส่ของขวัญตัวอย่าง
4. คัดลอก `.env.local.example` เป็น `.env.local` แล้วใส่ค่า:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project Settings → API → Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Project Settings → API → anon public key
5. รีสตาร์ท `npm run dev` — badge มุมขวาบนจะเปลี่ยนจาก `DEMO` เป็น `LIVE`

ทางเลือกสำหรับคนมี Docker: ใช้ Supabase CLI รัน локอลได้เลย

```bash
supabase start   # apply migration + seed ให้อัตโนมัติ แล้วเอา API URL / anon key ที่แสดงไปใส่ .env.local
```

## คำสั่งที่มีให้

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run dev` | รัน dev server |
| `npm run build` | build สำหรับ production |
| `npm start` | รัน production build |
| `npm run typecheck` | ตรวจ TypeScript |

## โครงสร้าง

```
app/
  layout.tsx          ฟอนต์ (Press Start 2P + Kanit) และ metadata
  page.tsx            หน้าแรก
  globals.css         ธีม pixel ทั้งหมด
components/
  XmasApp.tsx         ประกอบหน้า: header, ฉาก, modal, การ์ดของขวัญ, โหมดวางของเอง
  PlacementLayer.tsx  เลเยอร์ลาก/แตะวางของขวัญ + ghost preview + แถบปุ่มวางตรงนี้/ยกเลิก
  PixelTree.tsx       ต้นคริสต์มาส + พื้นหิมะ (วาดจาก grid)
  GiftSprite.tsx      sprite sheet 16x16 ของของขวัญทุกแบบ
  GiftForm.tsx        ฟอร์มเลือกของขวัญ + ชื่อ + ข้อความ
  GiftCard.tsx        การ์ดดูว่าใครให้อะไร
  Snowfall.tsx        หิมะ + ดาวระยิบระยับ
lib/
  types.ts            ชนิดข้อมูล + pixel sprite + palette
  tree.ts             สร้างต้นไม้/พื้นหิมะแบบ deterministic
  layout.ts           พิกัดที่ผู้ใช้วาง (dropTargetAt) + ตำแหน่งสำรองจาก slot
  store.ts            ชั้นข้อมูล (Supabase หรือ localStorage)
  supabase.ts         สร้าง client จาก env
hooks/useGifts.ts     โหลด + realtime + เพิ่มของขวัญ
supabase/migrations/  สคีมา (migration) — รันใน SQL Editor หรือผ่าน Supabase CLI
supabase/seed.sql     ของขวัญตัวอย่าง (ไม่บังคับ)
```

## หมายเหตุการออกแบบ

- **ตำแหน่งของขวัญ**: เก็บ `place` (`ground` = ใต้ต้นไม้, `tree` = บนต้นไม้) และพิกัด `x`, `y` เป็นเปอร์เซ็นต์
  (`tree` = ภายในกรอบต้นไม้, `ground` = ภายในฉาก) ทำให้ของขวัญอยู่ตรงจุดเดิมทุกขนาดจอ
  ส่วน `slot` (เลขลำดับแยกต่อ `place`) ยังใช้เป็นตำแหน่งสำรองสำหรับแถวเก่าที่ `x`/`y` เป็น `null`
- **วางของเอง**: หลังกรอกจากฟอร์ม เว็บเข้าสู่โหมดวางของ — ghost ของขวัญเกาะตามเมาส์/นิ้ว
  ลากหรือแตะบนต้นไม้ (ต้องอยู่ในเงาต้นไม้) จะได้ `place = tree`; แตะบนหิมะที่มองเห็นได้จะได้ `place = ground`;
  จุดอื่น (ท้องฟ้า/เหนือหิมะ) ถูกปฏิเสธ ปุ่ม "วางตรงนี้" ยืนยันตำแหน่งปัจจุบัน และ Esc/ยกเลิก ออกได้โดยไม่บันทึก
  แถบคำแนะนำอยู่ด้านบนของฉาก จึงไม่บังพื้นที่วางของด้านล่าง
- **ของขวัญบนต้นไม้**: ขนาดคิดเป็นสัดส่วนกับต้นไม้ จึงอยู่กับต้นเสมอทุกขนาดจอ
- **กัน slot ชนกัน**: การเพิ่มของขวัญทุกครั้งเรียกฟังก์ชัน `add_gift()` ซึ่งล็อก advisory lock
  แล้วคำนวณ `max(slot) + 1` แยกตาม `place` ในทรานแซกชันเดียว client ไม่มีสิทธิ์ insert ตรงๆ
- **RLS**: ทุกคนอ่านได้ แต่เขียนได้ทางฟังก์ชันเดียวเท่านั้น พร้อมตรวจความยาวชื่อ/ข้อความ ชนิดของขวัญ ค่า `place` และพิกัด `x`/`y` (0–100 หรือเป็น `null` ทั้งคู่)
- **Realtime**: subscribe ตาราง `gifts` เฉพาะ event `INSERT` แล้ว merge ตาม `id` (กันของซ้ำ)
- **โหมด DEMO**: ใช้ interface เดียวกับ Supabase ผ่าน `lib/store.ts` จึงสลับโหมดได้โดยไม่แตะ UI

## ก่อนเปิดให้คนเยอะๆ

anon key เปิดให้ใครก็เรียก `add_gift()` ได้ ถ้าจะโปรโมทวงกว้างแนะนำเพิ่ม rate limit
เช่น เปิด Supabase Auth (anonymous sign-in) แล้วจำกัดจำนวน insert ต่อ user ต่อชั่วโมง
หรือใส่ Vercel Edge Middleware / Cloudflare Turnstile หน้าฟอร์ม
