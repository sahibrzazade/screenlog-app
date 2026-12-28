import Link from "next/link";
import Image from "next/image";
import { Bookmark, BookOpen, CircleUserRound, Compass, LogOut, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/(auth)/actions";
import { getUnreadCount } from "@/lib/unread-count";
import { AccountMenu } from "@/components/account-menu";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { NotificationBell } from "@/components/notification-bell";

const NavLink = ({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: typeof Search;
}) => (
  <Link
    href={href}
    aria-label={label}
    className="flex items-center gap-1.5 rounded-md p-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:px-2 sm:py-1.5"
  >
    <Icon aria-hidden="true" className="size-5" />
    <span className="hidden sm:inline">{label}</span>
  </Link>
);

export const Navbar = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, unreadCount] = user
    ? await Promise.all([
        supabase.from("profiles").select("username, avatar_url").eq("id", user.id).single(),
        getUnreadCount(supabase, user.id).then((count) => count ?? 0),
      ])
    : [{ data: null }, 0];

  // Below `md` the tab bar replaces these links, and Log out is in settings.
  // Without a username there is no tab bar (every page redirects to
  // /choose-username), so the links stay and logging out remains possible.
  const hasTabBar = Boolean(profile?.username);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
        <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/" aria-label="Screenlog" className="flex items-center">
            <Image
              src="/screenlog-brand-assets/01-mark/screenlog-mark-gold.png"
              alt="Screenlog"
              width={1024}
              height={1404}
              priority
              className="h-8 w-auto sm:hidden"
            />
            <Image
              src="/screenlog-brand-assets/02-logo/screenlog-logo-dark-trimmed.png"
              alt="Screenlog"
              width={1763}
              height={349}
              priority
              className="hidden h-8 w-auto sm:block"
            />
          </Link>

          <div className="flex items-center gap-1 lg:gap-2">
            <div className={`items-center gap-1 lg:gap-2 ${hasTabBar ? "hidden md:flex" : "flex"}`}>
              <NavLink href="/search" label="Search" icon={Search} />
              <NavLink href="/discover" label="Discover" icon={Compass} />
              {user && (
                <>
                  <NavLink
                    href={profile?.username ? `/user/${profile.username}/watchlist` : "/choose-username"}
                    label="Watchlist"
                    icon={Bookmark}
                  />
                  <NavLink href="/diary" label="Diary" icon={BookOpen} />
                  <NavLink
                    href={profile?.username ? `/user/${profile.username}` : "/choose-username"}
                    label="Profile"
                    icon={CircleUserRound}
                  />
                </>
              )}
            </div>
            {user && profile?.username && (
              <NotificationBell userId={user.id} initialCount={unreadCount} />
            )}
            {profile?.username ? (
              <div className="ml-2 hidden md:block">
                <AccountMenu username={profile.username} avatarUrl={profile.avatar_url} />
              </div>
            ) : user ? (
              <form action={logout} className="ml-1">
                <button
                  type="submit"
                  aria-label="Log out"
                  className="flex cursor-pointer items-center gap-1.5 rounded-md p-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:px-2 sm:py-1.5"
                >
                  <LogOut aria-hidden="true" className="size-5" />
                  <span className="hidden lg:inline">Log out</span>
                </button>
              </form>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
      {/* Outside the header: its backdrop blur would anchor the fixed bar to it. */}
      {profile?.username && <MobileTabBar username={profile.username} />}
    </>
  );
};
