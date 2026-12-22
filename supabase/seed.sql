-- Optional: a few starter gifts so the tree is not empty.
-- Run AFTER the migrations (supabase/migrations/*.sql).
-- Tree rows carry manual x/y (% inside the tree box); null x/y falls back to slot placement.
-- Delete this file's rows if you want a clean pile:
--   delete from public.gifts where giver in ('น้องมิ้นท์','พี่โจ','คุณยาย','ออย','ทีมงาน','ป๊า','เจน');

insert into public.gifts (giver, kind, message, place, slot, x, y) values
  ('น้องมิ้นท์', 'teddy', 'ขอให้ปีนี้ใจดีกับทุกคนนะ', 'ground', 0, null, null),
  ('พี่โจ', 'sock', 'ถุงเท้าอุ่นๆ ใส่แล้วอย่าลืมกินวิตามิน', 'ground', 1, null, null),
  ('คุณยาย', 'candy', 'หวานๆ ไว้ก่อนนะลูก', 'ground', 2, null, null),
  ('ออย', 'ring', 'ของขวัญชิ้นเล็ก แต่ตั้งใจให้เลย', 'ground', 3, null, null),
  ('ทีมงาน', 'mug', 'โกโก้ร้อนหนึ่งแก้วสำหรับคืนหนาว', 'ground', 4, null, null),
  ('ป๊า', 'book', 'อ่านเล่นตอนว่างๆ นะ', 'ground', 5, null, null),
  ('เจน', 'ornament', 'เอาไปแขวนต้นไม้ปีหน้า', 'ground', 6, null, null),
  ('เจน', 'ornament', 'ลองแขวนบนต้นดูบ้าง', 'tree', 0, 40.91, 35.58),
  ('ทีมงาน', 'star', 'ดาวอีกดวงสำหรับกิ่งบน', 'tree', 1, 59.09, 35.58);
