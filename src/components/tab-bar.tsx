"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, BookOpen, CircleUserRound, Compass, Search } from "lucide-react";

/**
 * Main navigation for signed-in users: a full-width bar at the bottom of the
 * screen, and a centered floating dock from `md`. The `data-tab-bar` attribute
 * makes globals.css reserve its height under the page (see `--tab-bar-height`).
 */
export const TabBar = ({ username }: { username: string }) => {
  const pathname = usePathname();
  const profile = `/user/${username}`;
  const watchlist = `${profile}/watchlist`;

  const tabs = [
    { href: "/search", label: "Search", icon: Search, active: pathname === "/search" },
    { href: "/discover", label: "Discover", icon: Compass, active: pathname === "/discover" },
    { href: watchlist, label: "Watchlist", icon: Bookmark, active: pathname === watchlist },
    { href: "/diary", label: "Diary", icon: BookOpen, active: pathname === "/diary" },
    {
      href: profile,
      label: "Profile",
      icon: CircleUserRound,
      // The viewer's own subpages (films, stats, lists…) and settings, which
      // is reached from the profile.
      active:
        pathname === "/settings" ||
        pathname === profile ||
        (pathname.startsWith(`${profile}/`) && pathname !== watchlist),
    },
  ];

  return (
    <nav
      aria-label="Main tabs"
      data-tab-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:inset-x-auto md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:rounded-2xl md:border md:bg-surface/85 md:pb-0 md:shadow-xl md:shadow-black/50 md:backdrop-blur-md"
    >
      <ul className="flex h-14 md:px-2">
        {tabs.map(({ href, label, icon: Icon, active }) => (
          <li key={label} className="min-w-0 flex-1 md:w-24 md:flex-none">
            <Link
              href={href}
              // "page" is for the exact destination, "true" for a page inside it.
              aria-current={active ? (pathname === href ? "page" : "true") : undefined}
              className={`relative flex h-full touch-manipulation flex-col items-center justify-center gap-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                active
                  ? "font-semibold text-accent"
                  : "text-muted-foreground hover:text-foreground active:text-foreground"
              }`}
            >
              {active && (
                <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />
              )}
              <Icon aria-hidden="true" className="size-5 shrink-0" strokeWidth={active ? 2.5 : 2} />
              <span className="max-w-full truncate px-0.5">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
