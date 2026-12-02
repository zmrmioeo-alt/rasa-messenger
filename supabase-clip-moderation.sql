-- Apply after the fa_clips table has been created.
-- Only trusted app_metadata.role=admin users may inspect pending clips or change moderation status.
grant select, update on public.fa_clips to authenticated;

drop policy if exists "admins can review clips" on public.fa_clips;
create policy "admins can review clips"
on public.fa_clips
for select
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins can moderate clips" on public.fa_clips;
create policy "admins can moderate clips"
on public.fa_clips
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create index if not exists fa_clips_status_created_idx
on public.fa_clips (status, created_at desc);
