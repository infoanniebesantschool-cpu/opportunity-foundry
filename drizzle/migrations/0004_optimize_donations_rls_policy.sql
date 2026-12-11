drop policy if exists "Admins can read donations" on public.donations;
create policy "Admins can read donations"
  on public.donations
  for select
  to authenticated
  using ((select public.is_editor((select auth.uid()))));

drop policy if exists "Admins can update donations" on public.donations;
create policy "Admins can update donations"
  on public.donations
  for update
  to authenticated
  using ((select public.is_editor((select auth.uid()))))
  with check ((select public.is_editor((select auth.uid()))));

drop policy if exists "Admins can delete donations" on public.donations;
create policy "Admins can delete donations"
  on public.donations
  for delete
  to authenticated
  using ((select public.is_editor((select auth.uid()))));