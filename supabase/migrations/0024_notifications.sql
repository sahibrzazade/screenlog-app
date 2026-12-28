-- notifications: what happened to a user (someone followed them, or liked
-- their review). Private to the recipient, unlike the public tables it is
-- derived from. The activity feed keeps what followed people are doing.
--
-- Rows are written only by the triggers below, so writes that skip the app and
-- go straight to the API are covered, and nobody can forge a notification.
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  -- The recipient.
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Who followed or liked.
  actor_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  -- Unliking, or deleting the review, removes the notification with the like.
  review_like_id uuid references public.review_likes (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Null while unread.
  read_at timestamptz,
  constraint notifications_kind check (kind in ('follow', 'review_like')),
  constraint notifications_like_target check ((kind = 'review_like') = (review_like_id is not null))
);

-- The notifications page, newest first (id breaks ties between pages).
create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc, id desc);
-- The navbar's unread count.
create index notifications_user_unread_idx
  on public.notifications (user_id) where read_at is null;
-- One notification per follow and per like. The second also serves the
-- cascade from review_likes.
create unique index notifications_follow_idx
  on public.notifications (user_id, actor_id) where kind = 'follow';
create unique index notifications_review_like_idx
  on public.notifications (review_like_id) where review_like_id is not null;
-- The cascade when an actor deletes their account.
create index notifications_actor_idx on public.notifications (actor_id);

alter table public.notifications enable row level security;

create policy "notifications: select own"
  on public.notifications for select
  using ((select auth.uid()) = user_id);

create policy "notifications: update own"
  on public.notifications for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Supabase grants new tables to every API role by default (see 0022). Users
-- may only read their rows and mark them as read; guests get nothing.
revoke all on public.notifications from anon, authenticated;
grant select, update (read_at) on public.notifications to authenticated;
grant select, insert, update, delete on public.notifications to service_role;

-- The trigger functions run as their owner: the acting user has no write
-- access to notifications. created_at is the insert time, not the source
-- row's, which API callers can set to any value.
create function public.notify_follow()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.notifications (user_id, actor_id, kind)
  values (new.following_id, new.follower_id, 'follow')
  on conflict do nothing;
  return null;
end;
$$;

create trigger follows_notify
  after insert on public.follows
  for each row execute function public.notify_follow();

-- follows has no id to reference, so unfollowing is handled here instead of
-- by a foreign key.
create function public.remove_follow_notification()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  delete from public.notifications
  where kind = 'follow'
    and user_id = old.following_id
    and actor_id = old.follower_id;
  return null;
end;
$$;

create trigger follows_remove_notification
  after delete on public.follows
  for each row execute function public.remove_follow_notification();

create function public.notify_review_like()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  reviewer_id uuid;
begin
  -- Exactly one of the three ids is set (0018), so at most one row matches.
  select log.user_id into reviewer_id
  from (
    select user_id from public.movie_logs where id = new.movie_log_id
    union all
    select user_id from public.show_logs where id = new.show_log_id
    union all
    select user_id from public.season_logs where id = new.season_log_id
  ) log;

  insert into public.notifications (user_id, actor_id, kind, review_like_id)
  values (reviewer_id, new.user_id, 'review_like', new.id);
  return null;
end;
$$;

create trigger review_likes_notify
  after insert on public.review_likes
  for each row execute function public.notify_review_like();

-- Existing follows and likes leave the activity feed with this change, so they
-- move here. They count as read: nobody should start with a full badge.
insert into public.notifications (user_id, actor_id, kind, created_at, read_at)
select following_id, follower_id, 'follow', created_at, now()
from public.follows;

insert into public.notifications (user_id, actor_id, kind, review_like_id, created_at, read_at)
select log.user_id, review_like.user_id, 'review_like', review_like.id, review_like.created_at, now()
from public.review_likes review_like
join (
  select id, user_id from public.movie_logs
  union all
  select id, user_id from public.show_logs
  union all
  select id, user_id from public.season_logs
) log on log.id in (review_like.movie_log_id, review_like.show_log_id, review_like.season_log_id);

-- Realtime sends inserts and updates only to users who can select the row.
alter publication supabase_realtime add table public.notifications;
