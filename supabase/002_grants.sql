grant usage on schema public to anon, authenticated;
grant select on grades, subjects, lessons to anon, authenticated;
grant select, insert, update, delete on worksheets, games, sessions, revision_papers to authenticated;
grant select, insert, update on session_players to anon, authenticated;
grant select, insert on solo_results to anon, authenticated;
grant select on sessions to anon;
grant select on profiles to authenticated;
grant insert, update on profiles to authenticated;
