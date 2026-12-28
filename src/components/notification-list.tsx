"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { loadMoreNotifications, markNotificationsRead } from "@/app/notifications/actions";
import { formatRelativeTime } from "@/lib/date";
import type { NotificationCursor, NotificationItem } from "@/lib/notifications";
import { posterUrl } from "@/lib/tmdb/images";

type NotificationListProps = {
  initialItems: NotificationItem[];
  initialCursor: NotificationCursor | null;
};

/**
 * The first page is server-rendered, "Show more" appends the next one.
 * Opening the list marks it as read, but items that were unread keep their
 * highlight for this visit, so the user can tell what is new.
 */
export const NotificationList = ({ initialItems, initialCursor }: NotificationListProps) => {
  const [items, setItems] = useState(initialItems);
  const [cursor, setCursor] = useState(initialCursor);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Marking always covers everything older too, so if nothing on the first
  // page is unread, nothing after it is.
  const [newestSeen] = useState(() =>
    initialItems.some((item) => !item.read) ? initialItems[0].createdAt : null,
  );
  useEffect(() => {
    if (newestSeen) void markNotificationsRead(newestSeen).catch(() => {});
  }, [newestSeen]);

  const showMore = () => {
    if (!cursor) return;
    setError(null);
    startTransition(async () => {
      try {
        const page = await loadMoreNotifications(cursor);
        setItems((current) => [...current, ...page.items]);
        setCursor(page.nextCursor);
      } catch {
        setError("Couldn't load more notifications. Please try again.");
      }
    });
  };

  if (items.length === 0) {
    return (
      <p className="mt-4 text-muted-foreground">
        Nothing yet. You&apos;ll see it here when someone follows you or likes one of your reviews.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <ul className="flex flex-col">
        {items.map((item) => (
          <NotificationRow key={item.id} item={item} />
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {cursor && (
        <button
          type="button"
          onClick={showMore}
          disabled={pending}
          className="mt-4 cursor-pointer rounded-md border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Loading…" : "Show more"}
        </button>
      )}
    </div>
  );
};

const NotificationRow = ({ item }: { item: NotificationItem }) => {
  const { username, avatarUrl } = item.actor;
  const profileHref = username ? `/user/${username}` : null;
  const poster = item.kind === "review_like" ? posterUrl(item.posterPath) : null;

  const actor = profileHref ? (
    <Link href={profileHref} className="font-medium text-foreground hover:underline">
      {username}
    </Link>
  ) : (
    <span className="font-medium text-foreground">Someone</span>
  );
  const avatar = (
    <span className="relative block size-12 overflow-hidden rounded-full bg-surface-elevated">
      <Image src={avatarUrl || "/default-avatar.png"} alt="" fill sizes="48px" className="object-cover" />
    </span>
  );

  return (
    <li
      className={`-mx-2 flex gap-3 border-t border-border px-2 py-3 first:border-t-0 ${
        item.read ? "" : "bg-surface"
      }`}
    >
      {/* The name next to it is the same link, so this one is skipped by keyboards and screen readers. */}
      {profileHref ? (
        <Link href={profileHref} tabIndex={-1} aria-hidden className="shrink-0 self-start">
          {avatar}
        </Link>
      ) : (
        <span className="shrink-0 self-start">{avatar}</span>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 text-sm text-muted-foreground">
            {!item.read && <span className="sr-only">New: </span>}
            {item.kind === "follow" ? (
              <>{actor} followed you</>
            ) : (
              <>
                {actor} liked your review of{" "}
                <Link href={item.href} className="font-medium text-foreground hover:underline">
                  {item.title ?? "a title"}
                </Link>
              </>
            )}
          </p>
          <span className="flex shrink-0 items-center gap-2">
            <time
              dateTime={item.createdAt}
              // Relative time can differ by a minute between server and client render.
              suppressHydrationWarning
              className="text-xs text-muted-foreground"
            >
              {formatRelativeTime(item.createdAt)}
            </time>
            {!item.read && <span aria-hidden="true" className="size-2 rounded-full bg-accent" />}
          </span>
        </div>
        {item.kind === "review_like" && item.review && (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.review}</p>
        )}
      </div>

      {item.kind === "review_like" && (
        <Link href={item.href} tabIndex={-1} aria-hidden className="shrink-0 self-start">
          <span className="relative block h-18 w-12 overflow-hidden rounded bg-surface-elevated">
            {poster && <Image src={poster} alt="" fill sizes="48px" className="object-cover" />}
          </span>
        </Link>
      )}
    </li>
  );
};
