-- Migration 003: Lock down Supabase with RLS (Phase 8)
-- All writes now go through Nuxt server/api using SUPABASE_SERVICE_ROLE_KEY (which bypasses RLS).
-- This prevents anyone from using the public anon key in browser DevTools to insert/update/delete data.

-- 1. Enable RLS on all tables
alter table if exists "Account"           enable row level security;
alter table if exists "Sheet"             enable row level security;
alter table if exists "Professor"         enable row level security;
alter table if exists "professor_subject" enable row level security;
alter table if exists "Major"             enable row level security;
alter table if exists "Year"              enable row level security;
alter table if exists "Subject"           enable row level security;
alter table if exists "favsheet"          enable row level security;
alter table if exists "Favorite"          enable row level security;
alter table if exists "comment"           enable row level security;

-- 2. Drop any existing permissive write policies for anon/public on these tables
do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('Account','Sheet','Professor','professor_subject','Major','Year','Subject','favsheet','Favorite','comment')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- 3. Temporary public READ-ONLY policies (for client-side reads until Phase 9 moves reads to server/api)
-- Note: Account is NOT readable by anon (protects emails, student_ids, password_hash).
-- Note: email_otps & auth_rate_events have RLS enabled with NO policies (completely blocked from anon).
create policy "anon_read_sheet"             on "Sheet"             for select to anon, authenticated using (true);
create policy "anon_read_professor"         on "Professor"         for select to anon, authenticated using (true);
create policy "anon_read_professor_subject" on "professor_subject" for select to anon, authenticated using (true);
create policy "anon_read_major"             on "Major"             for select to anon, authenticated using (true);
create policy "anon_read_year"              on "Year"              for select to anon, authenticated using (true);
create policy "anon_read_subject"           on "Subject"           for select to anon, authenticated using (true);
create policy "anon_read_favsheet"          on "favsheet"          for select to anon, authenticated using (true);
create policy "anon_read_comment"           on "comment"           for select to anon, authenticated using (true);

-- 4. Lock down Storage buckets: allow public read only; block anon direct insert/update/delete
-- (Uploads now happen via signed upload URLs issued by POST /api/uploads/sign)
do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
  loop
    execute format('drop policy if exists %I on storage.objects', p.policyname);
  end loop;
end $$;

create policy "public_read_sheets_and_profile"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('sheets', 'profile'));
