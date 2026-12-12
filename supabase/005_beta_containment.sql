begin;
revoke all on public.session_players, public.solo_results, public.sessions from anon, authenticated;
update storage.buckets set public = false where id = 'papers';
drop policy if exists "public read papers" on storage.objects;
commit;
