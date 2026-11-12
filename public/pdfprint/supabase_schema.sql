-- คัดลอก SQL นี้ไปรันในเมนู SQL Editor ของ Supabase Dashboard
create table if not exists public.project_progress_requests (
  id uuid default gen_random_uuid() primary key,
  doc_date text not null default '',           -- วันที่มุมขวาบน
  exam_date text not null default '',          -- วันที่ขอสอบ
  exam_time text default '',                   -- เวลาสอบ
  exam_room text default '',                   -- ห้องสอบ
  exam_building text default '',               -- อาคาร
  exam_floor text default '',                  -- ชั้น
  project_title_th text not null default '',   -- ชื่อโครงงาน (ภาษาไทย)
  project_title_en text default '',            -- ชื่อโครงงาน (ภาษาอังกฤษ)
  students jsonb not null default '[]'::jsonb, -- ตารางผู้จัดทำโครงงาน [{student_id, name, year, phone, email, gpa}]
  advisor_main text not null default '',       -- ชื่ออาจารย์ที่ปรึกษา
  advisor_co text default '',                  -- ชื่ออาจารย์ที่ปรึกษาร่วม
  head_of_dept text default '',                -- ชื่อหัวหน้าสาขา
  advisor_sign_name text default '',           -- ชื่อในวงเล็บใต้ลายเซ็นอาจารย์ที่ปรึกษา
  committee_chair text default '',             -- ประธานกรรมการ (หน้า 2)
  committee_member text default '',            -- กรรมการ (หน้า 2)
  committee_secretary text default '',         -- กรรมการและเลขานุการ (หน้า 2)
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- กรณีเคยสร้างตารางไว้แล้ว ให้เพิ่มคอลัมน์คณะกรรมการเพิ่มเติม
alter table public.project_progress_requests add column if not exists committee_chair text default '';
alter table public.project_progress_requests add column if not exists committee_member text default '';
alter table public.project_progress_requests add column if not exists committee_secretary text default '';

-- เปิดใช้งาน RLS และอนุญาตให้เข้าถึงผ่าน Anon Key สำหรับใช้งานในเว็บฟอร์ม
alter table public.project_progress_requests enable row level security;

drop policy if exists "Allow public read access" on public.project_progress_requests;
create policy "Allow public read access"
  on public.project_progress_requests for select
  using (true);

drop policy if exists "Allow public insert access" on public.project_progress_requests;
create policy "Allow public insert access"
  on public.project_progress_requests for insert
  with check (true);

drop policy if exists "Allow public update access" on public.project_progress_requests;
create policy "Allow public update access"
  on public.project_progress_requests for update
  using (true);

drop policy if exists "Allow public delete access" on public.project_progress_requests;
create policy "Allow public delete access"
  on public.project_progress_requests for delete
  using (true);
