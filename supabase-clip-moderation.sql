-- Apply after the fa_clips, fa_clip_comments, and fa_clip_likes tables exist.
-- Authorization uses app_metadata (not user-editable user_metadata).
grant select, update on public.fa_clips to authenticated;

drop policy if exists "admins can review clips" on public.fa_clips;
drop policy if exists "approved clips are public" on public.fa_clips;
create policy "approved clips public owned clips or admins"
on public.fa_clips
for select
to anon, authenticated
using (
  status = 'approved'
  or user_id = (select auth.uid())
  or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

drop policy if exists "admins can moderate clips" on public.fa_clips;
create policy "admins can moderate clips"
on public.fa_clips
for update
to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create index if not exists fa_clips_status_created_idx on public.fa_clips (status, created_at desc);
create index if not exists fa_clips_user_id_idx on public.fa_clips (user_id);
create index if not exists fa_clip_comments_clip_created_idx on public.fa_clip_comments (clip_id, created_at);
create index if not exists fa_clip_comments_user_id_idx on public.fa_clip_comments (user_id);
create index if not exists fa_clip_likes_user_id_idx on public.fa_clip_likes (user_id);
