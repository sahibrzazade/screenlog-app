import Link from "next/link";
import { Bell } from "lucide-react";

/** Navbar link to the notifications page, with the number of unread ones. */
export const NotificationBell = ({ unreadCount }: { unreadCount: number }) => (
  <Link
    href="/notifications"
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
