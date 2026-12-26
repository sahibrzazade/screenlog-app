-- A watch date is something the user states, never something inferred.
-- Until now every log got one: the "Watched" toggle stamped today, and a
-- first star rating fell back to the `current_date` default. An undated log
-- now means "watched, date unknown": it counts as watched and rated but is
-- not a diary entry.
--
-- Existing rows keep their dates: auto-stamped ones can't be told apart from
-- real ones, so users fix them from the log form.
--
-- Note for readers: Postgres sorts nulls first in `desc` order, so every
-- `watched_date desc` query must ask for nulls last explicitly.

alter table public.movie_logs
  alter column watched_date drop not null,
  alter column watched_date drop default;

alter table public.show_logs
  alter column watched_date drop not null,
  alter column watched_date drop default;

alter table public.season_logs
  alter column watched_date drop not null,
  alter column watched_date drop default;
