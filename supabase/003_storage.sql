insert into storage.buckets (id, name, public) values ('papers', 'papers', true)
on conflict (id) do nothing;

drop policy if exists "teacher upload papers" on storage.objects;
create policy "teacher upload papers" on storage.objects for insert to authenticated
  with check (bucket_id = 'papers');
drop policy if exists "public read papers" on storage.objects;
create policy "public read papers" on storage.objects for select to anon, authenticated
  using (bucket_id = 'papers');
