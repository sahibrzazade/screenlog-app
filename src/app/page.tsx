import Image from "next/image";
import Link from "next/link";
import { Bookmark, Film, Search, Tv } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getWatchlistItems } from "@/lib/watchlist";
import { getDiaryData } from "@/lib/diary";
import { HomeSection } from "@/components/home-section";
import { MediaRow } from "@/components/media-row";
import { ActivityFeed } from "@/components/activity-feed";
import { getActivityFeed } from "@/lib/activity";
import { redirect } from "next/navigation";

/**
 * Home is the personal page for signed-in users; browse content (mood
 * picker, popular rows) lives on /discover. Guests never reach it: the proxy
 * serves them the landing page (src/app/welcome) at `/`.
 */
const Home = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Only if the proxy saw a session this render does not (it just expired).
  if (!user) redirect("/login");

  const [watchlistItems, diaryData, profile, activity] = await Promise.all([
    getWatchlistItems(supabase, user.id),
    getDiaryData(supabase, user.id),
    supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single()
      .then(({ data }) => data),
    getActivityFeed(supabase, user.id),
  ]);

  const watchlistKeys = new Set(
    watchlistItems.map((item) => `${item.mediaType}-${item.id}`),
  );
  const continueWatchlistItems = watchlistItems.slice(0, 6);

  return (
    <main>
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="hero-backdrop pointer-events-none absolute inset-0"
        />

        <div className="relative mx-auto max-w-3xl px-4 py-24 text-center">
          {profile?.username ? (
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Welcome back, {profile.username}
            </h1>
          ) : (
            <Image
              src="/screenlog-brand-assets/02-logo/screenlog-logo-dark-trimmed.png"
              alt="Screenlog"
              width={1763}
              height={349}
              priority
              className="mx-auto h-14 w-auto sm:h-16"
            />
          )}
          <p className="mt-6 text-lg text-muted-foreground">
            {profile?.username
              ? "Pick up where you left off, or find something new."
              : "Track every movie and show you watch. Rate it, review it, remember it."}
          </p>

          <dl className="mt-10 flex items-center justify-center gap-6 font-mono text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Film aria-hidden="true" className="size-4" />
              <dt className="sr-only">Films logged</dt>
              <dd>{diaryData.movies.length} films</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Tv aria-hidden="true" className="size-4" />
              <dt className="sr-only">Shows logged</dt>
              <dd>{diaryData.shows.length} shows</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Bookmark aria-hidden="true" className="size-4" />
              <dt className="sr-only">On your watchlist</dt>
              <dd>{watchlistItems.length} watchlist</dd>
            </div>
          </dl>

          <form action="/search" className="relative mx-auto mt-12 max-w-md">
            <label htmlFor="home-search" className="sr-only">
              Search movies and TV shows
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground"
            />
            <input
              id="home-search"
              type="search"
              name="q"
              placeholder="Search movies and TV shows..."
              className="w-full rounded-md border border-border bg-surface py-2.5 pr-3 pl-9 text-foreground placeholder:text-subtle-foreground focus:border-accent focus:outline-none"
            />
          </form>
        </div>
      </section>

      <div className="pb-16">
        {continueWatchlistItems.length > 0 && (
          <HomeSection
            title="Pick up where you left off"
            action={
              <Link
                href={
                  profile?.username
                    ? `/user/${profile.username}/watchlist`
                    : "/watchlist"
                }
                className="text-sm text-accent hover:text-accent-hover"
              >
                See all
              </Link>
            }
          >
            <MediaRow
              items={continueWatchlistItems}
              userId={user.id}
              watchlistKeys={watchlistKeys}
            />
          </HomeSection>
        )}

        {activity && (
          <HomeSection title="Activity">
            <ActivityFeed
              initialItems={activity.items}
              initialCursor={activity.nextCursor}
            />
          </HomeSection>
        )}
      </div>
    </main>
  );
};

export default Home;
