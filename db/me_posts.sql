-- 개인 홈페이지(me/)의 홍보 영상·자료실 글. 누구나 읽고, 사무 자동화 관리자(ow_is_admin)만 쓴다.
create table public.me_posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('video','file')),
  title text not null check (length(title) between 1 and 200),
  cat text check (length(cat) <= 40),
  date date not null default current_date,
  description text check (length(description) <= 1000),
  youtube text check (length(youtube) <= 300),
  url text check (length(url) <= 500),
  file_path text check (length(file_path) <= 300),
  file_name text check (length(file_name) <= 200),
  file_size bigint,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index me_posts_kind_date on public.me_posts (kind, date desc);
alter table public.me_posts enable row level security;
create policy me_posts_read on public.me_posts for select to anon, authenticated using (true);
create policy me_posts_insert on public.me_posts for insert to authenticated with check (public.ow_is_admin());
create policy me_posts_update on public.me_posts for update to authenticated using (public.ow_is_admin()) with check (public.ow_is_admin());
create policy me_posts_delete on public.me_posts for delete to authenticated using (public.ow_is_admin());
grant select on public.me_posts to anon, authenticated;
grant insert, update, delete on public.me_posts to authenticated;

-- 공개 파일함 (자료실 파일·짧은 영상). 파일 하나 50MB까지.
insert into storage.buckets (id, name, public, file_size_limit)
values ('me-public', 'me-public', true, 52428800)
on conflict (id) do nothing;
create policy me_public_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'me-public' and public.ow_is_admin());
create policy me_public_update on storage.objects for update to authenticated
  using (bucket_id = 'me-public' and public.ow_is_admin());
create policy me_public_delete on storage.objects for delete to authenticated
  using (bucket_id = 'me-public' and public.ow_is_admin());
-- 2026-12-01: 사진 전시실 글(kind = 'photo') 허용
alter table public.me_posts drop constraint me_posts_kind_check;
alter table public.me_posts add constraint me_posts_kind_check check (kind in ('video','file','photo'));-- 2026-12-08: 자료실(kind = 'file')은 본부 관리자만 목록·파일을 본다. 수양관 계정·비로그인은 볼 수 없다.
create or replace function public.ow_is_hq_admin() returns boolean
  language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from ow_profiles where id = auth.uid() and active and role = '관리자' and site_id is null) $$;
grant execute on function public.ow_is_hq_admin() to authenticated, anon;
drop policy if exists me_posts_read on public.me_posts;
create policy me_posts_read on public.me_posts for select to anon, authenticated
  using (kind <> 'file' or public.ow_is_hq_admin());
drop policy if exists me_private_read on storage.objects;
create policy me_private_read on storage.objects for select to authenticated
  using (bucket_id = 'me-private' and case when name like 'sphoto/%' then public.ow_is_admin() else public.ow_is_hq_admin() end);

-- 영상 멀티 뷰어 기본 영상 설정 (관리자 지정)
create table if not exists public.me_settings (key text primary key, value text, updated_at timestamptz not null default now());
alter table public.me_settings enable row level security;
drop policy if exists me_settings_read on public.me_settings;
create policy me_settings_read on public.me_settings for select using (true);
drop policy if exists me_settings_write on public.me_settings;
create policy me_settings_write on public.me_settings for all to authenticated using (public.ow_is_hq_admin()) with check (public.ow_is_hq_admin());
grant select on public.me_settings to anon, authenticated;
grant insert, update, delete on public.me_settings to authenticated;
