create extension if not exists pgcrypto;
create table if not exists public.fa_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique, display_name text not null default 'هوادار فوتبال',
 favorite_team text, avatar_url text, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.fa_rooms (
 id uuid primary key default gen_random_uuid(), name text not null, description text,
 room_type text not null default 'group' check(room_type in ('group','channel','dm')),
 is_public boolean not null default false, created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create table if not exists public.fa_room_members (
 room_id uuid not null references public.fa_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 member_role text not null default 'member' check(member_role in ('owner','moderator','member')),
 joined_at timestamptz not null default now(), primary key(room_id,user_id)
);
create table if not exists public.fa_messages (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.fa_rooms(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(body) between 1 and 4000), created_at timestamptz not null default now()
);
create index if not exists fa_messages_room_created_idx on public.fa_messages(room_id,created_at desc);
create index if not exists fa_members_user_idx on public.fa_room_members(user_id);
create index if not exists fa_messages_sender_idx on public.fa_messages(sender_id);
create index if not exists fa_rooms_created_by_idx on public.fa_rooms(created_by);
create table if not exists public.fa_news (
 id uuid primary key default gen_random_uuid(), title text not null, summary text, url text,
 category text not null default 'world', source text, published_at timestamptz,
 created_at timestamptz not null default now(), is_pinned boolean not null default false
);
alter table public.fa_profiles enable row level security;
alter table public.fa_rooms enable row level security;
alter table public.fa_room_members enable row level security;
alter table public.fa_messages enable row level security;
alter table public.fa_news enable row level security;
create policy "fa_news_public_read" on public.fa_news for select to anon,authenticated using(true);
create policy "fa_news_admin_insert" on public.fa_news for insert to authenticated
 with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy "fa_news_admin_update" on public.fa_news for update to authenticated
 using(((select auth.jwt())->'app_metadata'->>'role')='admin')
 with check(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy "fa_news_admin_delete" on public.fa_news for delete to authenticated
 using(((select auth.jwt())->'app_metadata'->>'role')='admin');
create policy "fa_profiles_read_signedin" on public.fa_profiles for select to authenticated using(true);
create policy "fa_profiles_insert_own" on public.fa_profiles for insert to authenticated with check((select auth.uid())=id);
create policy "fa_profiles_update_own" on public.fa_profiles for update to authenticated
 using((select auth.uid())=id) with check((select auth.uid())=id);
create policy "fa_rooms_read_public_or_member" on public.fa_rooms for select to authenticated
 using(is_public or exists(select 1 from public.fa_room_members m where m.room_id=id and m.user_id=(select auth.uid())));
create policy "fa_rooms_create" on public.fa_rooms for insert to authenticated with check((select auth.uid())=created_by);
create policy "fa_rooms_update_owner" on public.fa_rooms for update to authenticated using(created_by=(select auth.uid())) with check(created_by=(select auth.uid()));
create policy "fa_rooms_delete_owner" on public.fa_rooms for delete to authenticated using(created_by=(select auth.uid()));
create policy "fa_members_read_own" on public.fa_room_members for select to authenticated using(user_id=(select auth.uid()));
create policy "fa_members_join_or_invite" on public.fa_room_members for insert to authenticated with check(
 (user_id=(select auth.uid()) and exists(select 1 from public.fa_rooms r where r.id=room_id and (r.is_public or r.created_by=(select auth.uid()))))
 or exists(select 1 from public.fa_room_members own where own.room_id=fa_room_members.room_id and own.user_id=(select auth.uid()) and own.member_role in ('owner','moderator'))
);
create policy "fa_members_leave_or_remove" on public.fa_room_members for delete to authenticated
 using(user_id=(select auth.uid()) or exists(select 1 from public.fa_room_members own where own.room_id=fa_room_members.room_id and own.user_id=(select auth.uid()) and own.member_role='owner'));
create policy "fa_messages_read_member_or_public" on public.fa_messages for select to authenticated using(
 exists(select 1 from public.fa_rooms r where r.id=room_id and (r.is_public or exists(select 1 from public.fa_room_members m where m.room_id=r.id and m.user_id=(select auth.uid()))))
);
create policy "fa_messages_send_member" on public.fa_messages for insert to authenticated with check(
 sender_id=(select auth.uid()) and exists(select 1 from public.fa_rooms r where r.id=room_id and
 (r.is_public or exists(select 1 from public.fa_room_members m where m.room_id=r.id and m.user_id=(select auth.uid()))) and
 (r.room_type<>'channel' or r.created_by=(select auth.uid()) or exists(select 1 from public.fa_room_members m where m.room_id=r.id and m.user_id=(select auth.uid()) and m.member_role in ('owner','moderator')))
));
create policy "fa_messages_delete_own_or_admin" on public.fa_messages for delete to authenticated
 using(sender_id=(select auth.uid()) or ((select auth.jwt())->'app_metadata'->>'role')='admin');
grant select on public.fa_news to anon,authenticated;
grant insert,update,delete on public.fa_news to authenticated;
grant select,insert,update,delete on public.fa_profiles to authenticated;
grant select,insert,update,delete on public.fa_rooms to authenticated;
grant select,insert,delete on public.fa_room_members to authenticated;
grant select,insert,delete on public.fa_messages to authenticated;
insert into public.fa_rooms(name,description,room_type,is_public)
select 'گپ عمومی فوتبال','گفت‌وگوی آزاد هواداران فوتبال','group',true
where not exists(select 1 from public.fa_rooms where name='گپ عمومی فوتبال' and is_public=true);
do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='fa_messages') then alter publication supabase_realtime add table public.fa_messages; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='fa_room_members') then alter publication supabase_realtime add table public.fa_room_members; end if;
end $$;
-- Football Arena profile media and extended profile fields
alter table public.fa_profiles
  add column if not exists bio text not null default '',
  add column if not exists cover_url text,
  add column if not exists position text not null default '';
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('fa-profile-media','fa-profile-media',true,5242880,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];
drop policy if exists "fa_profile_media_upload_own" on storage.objects;
create policy "fa_profile_media_upload_own" on storage.objects for insert to authenticated
with check (bucket_id='fa-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "fa_profile_media_update_own" on storage.objects;
create policy "fa_profile_media_update_own" on storage.objects for update to authenticated
using (bucket_id='fa-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='fa-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "fa_profile_media_delete_own" on storage.objects;
create policy "fa_profile_media_delete_own" on storage.objects for delete to authenticated
using (bucket_id='fa-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text);


-- Admin-only moderation access for user-submitted clips.
drop policy if exists "admins can review clips" on public.fa_clips;
create policy "admins can review clips"
on public.fa_clips for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "admins can moderate clips" on public.fa_clips;
create policy "admins can moderate clips"
on public.fa_clips for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
