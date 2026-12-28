"use client";

import { useEffect, useEffectEvent, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { getUnreadCount } from "@/lib/unread-count";

const NOTIFICATIONS_PATH = "/notifications";

/** Reading a full page sends one event per row; they share one recount. */
const RECOUNT_DELAY_MS = 150;

type NotificationBellProps = {
  userId: string;
  /** Unread count from the server render. */
  initialCount: number;
};

/**
 * Navbar link to the notifications page, with a live unread count. Realtime
 * events only signal that something changed: the count is always read again,
 * never added up here, so a missed or repeated event can't make it drift.
 */
export const NotificationBell = ({ userId, initialCount }: NotificationBellProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(initialCount);

  // A new server count (after the page marks items as read) replaces the live one.
  const [serverCount, setServerCount] = useState(initialCount);
  if (initialCount !== serverCount) {
    setServerCount(initialCount);
    setUnreadCount(initialCount);
  }

  const sync = useEffectEvent(async () => {
    const count = await getUnreadCount(createClient(), userId);
    if (count === null) return;
    setUnreadCount(count);
    // The open page loads what's new, and marks it as read once it's on screen.
    if (count > 0 && pathname === NOTIFICATIONS_PATH && !document.hidden) router.refresh();
  });

  const announce = useEffectEvent(async (notificationId: string) => {
    // A hidden tab would show it late, and once per open tab; the badge is enough.
    if (pathname === NOTIFICATIONS_PATH || document.hidden) return;
    const { data } = await createClient()
      .from("notifications")
      .select("kind, actor:profiles!notifications_actor_id_fkey(username)")
      .eq("id", notificationId)
      .maybeSingle<{ kind: "follow" | "review_like"; actor: { username: string | null } | null }>();
    // Already taken back, e.g. an accidental like.
    if (!data) return;
    const actor = data.actor?.username ?? "Someone";
    toast(data.kind === "follow" ? `${actor} followed you` : `${actor} liked your review`, {
      action: { label: "View", onClick: () => router.push(NOTIFICATIONS_PATH) },
    });
  });

  useEffect(() => {
    const supabase = createClient();
    let recount: ReturnType<typeof setTimeout> | undefined;
    const syncSoon = () => {
      clearTimeout(recount);
      recount = setTimeout(() => void sync(), RECOUNT_DELAY_MS);
    };

    const filter = {
      schema: "public",
      table: "notifications",
      filter: `user_id=eq.${userId}`,
    };
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on<{ id: string }>("postgres_changes", { event: "INSERT", ...filter }, ({ new: row }) => {
        syncSoon();
        void announce(row.id);
      })
      // Read in another tab.
      .on("postgres_changes", { event: "UPDATE", ...filter }, syncSoon);

    let active = true;
    // Without the user's token the channel would join as a guest, whom RLS
    // sends nothing. Every (re)join also catches up on missed events.
    void supabase.realtime.setAuth().then(() => {
      if (!active) return;
      channel.subscribe((status) => {
        if (status === "SUBSCRIBED") void sync();
      });
    });

    // Covers what Realtime doesn't: removed notifications and lost connections.
    const onVisible = () => {
      if (!document.hidden) void sync();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      active = false;
      clearTimeout(recount);
      document.removeEventListener("visibilitychange", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  return (
    <Link
      href={NOTIFICATIONS_PATH}
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
      className="relative -mr-3 flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:mr-0 md:size-9"
    >
      <Bell aria-hidden="true" className="size-5" />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] leading-none font-semibold text-accent-foreground tabular-nums ring-2 ring-background md:-top-0.5 md:-right-0.5"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </Link>
  );
};
