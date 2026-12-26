import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDiaryData, latestPerTitle, sortDiaryEntries, type DiaryEntry } from "@/lib/diary";

vi.mock("@/lib/tmdb/client", () => ({
  tmdbFetch: vi.fn(async (path: string) =>
    path.startsWith("/movie/")
      ? { title: "Movie", poster_path: null }
      : { name: "Breaking Bad", poster_path: null, seasons: [{ season_number: 2, name: "Season 2" }] },
  ),
}));

/** Minimal stand-in for `from(table).select().eq().order()` returning fixed rows per table. */
const fakeSupabase = (rowsByTable: Record<string, unknown[]>) =>
  ({
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          order: async () => ({ data: rowsByTable[table] ?? [] }),
        }),
      }),
    }),
  }) as unknown as SupabaseClient;

const logRow = { rating: 4, review: null, watched_date: "2026-01-01", created_at: "2026-01-01T00:00:00Z" };

describe("getDiaryData links", () => {
  it("links a season entry to its season page and a show entry to the show page", async () => {
    const { shows } = await getDiaryData(
      fakeSupabase({
        season_logs: [{ ...logRow, id: "s", tmdb_show_id: 1396, season_number: 2 }],
        show_logs: [{ ...logRow, id: "w", tmdb_show_id: 1396, status: "completed" }],
      }),
      "user",
    );

    expect(shows.find((e) => e.id === "s")?.href).toBe("/tv/1396/season/2");
    expect(shows.find((e) => e.id === "w")?.href).toBe("/tv/1396");
  });

  it("lists a rewatched movie or season once, with its latest watch", async () => {
    const { movies, shows } = await getDiaryData(
      fakeSupabase({
        movie_logs: [
          { ...logRow, id: "m-first", tmdb_movie_id: 550, rating: 3, watched_date: "2025-03-02" },
          { ...logRow, id: "m-latest", tmdb_movie_id: 550, rating: 5, watched_date: "2026-11-07" },
        ],
        season_logs: [
          { ...logRow, id: "s-first", tmdb_show_id: 1396, season_number: 2, created_at: "2026-01-01T08:00:00Z" },
          { ...logRow, id: "s-latest", tmdb_show_id: 1396, season_number: 2, created_at: "2026-01-01T09:00:00Z" },
        ],
      }),
      "user",
    );

    expect(movies.map((e) => [e.id, e.rating])).toEqual([["m-latest", 5]]);
    expect(shows.map((e) => e.id)).toEqual(["s-latest"]);
  });

  it("includes undated logs as watched titles, after the dated ones", async () => {
    const { movies } = await getDiaryData(
      fakeSupabase({
        movie_logs: [
          { ...logRow, id: "undated", tmdb_movie_id: 1, watched_date: null, created_at: "2026-12-26T00:00:00Z" },
          { ...logRow, id: "dated", tmdb_movie_id: 2, watched_date: "2023-04-01" },
        ],
      }),
      "user",
    );

    expect(movies.map((e) => [e.id, e.watchedDate])).toEqual([
      ["dated", "2023-04-01"],
      ["undated", null],
    ]);
  });

  it("keeps a title's dated watch over a newer undated one", async () => {
    const { movies } = await getDiaryData(
      fakeSupabase({
        movie_logs: [
          { ...logRow, id: "undated", tmdb_movie_id: 1, watched_date: null, created_at: "2026-12-26T00:00:00Z" },
          { ...logRow, id: "dated", tmdb_movie_id: 1, watched_date: "2023-04-01" },
        ],
      }),
      "user",
    );

    expect(movies.map((e) => e.id)).toEqual(["dated"]);
  });
});

describe("latestPerTitle", () => {
  it("keeps the first entry per title and different titles apart", () => {
    const entries = [
      entry({ id: "dune-2", href: "/movie/1" }),
      entry({ id: "s1", href: "/tv/9/season/1" }),
      entry({ id: "dune-1", href: "/movie/1" }),
      entry({ id: "show", href: "/tv/9" }),
    ];

    expect(latestPerTitle(entries).map((e) => e.id)).toEqual(["dune-2", "s1", "show"]);
  });
});

const entry = (overrides: Partial<DiaryEntry>): DiaryEntry => ({
  id: "id",
  mediaType: "movie",
  title: "Title",
  posterPath: null,
  rating: 4,
  review: null,
  watchedDate: "2020-01-01",
  createdAt: "2020-01-01T00:00:00Z",
  href: "/movie/1",
  ...overrides,
});

describe("sortDiaryEntries", () => {
  it("sorts entries by watchedDate descending", () => {
    const entries = [
      entry({ id: "a", watchedDate: "2020-01-01" }),
      entry({ id: "b", watchedDate: "2022-06-15" }),
      entry({ id: "c", watchedDate: "2021-03-10" }),
    ];

    expect(sortDiaryEntries(entries).map((e) => e.id)).toEqual(["b", "c", "a"]);
  });

  it("merges movie and season entries into one chronological list", () => {
    const entries = [
      entry({ id: "movie", mediaType: "movie", watchedDate: "2020-05-01" }),
      entry({ id: "season", mediaType: "season", watchedDate: "2020-06-01" }),
    ];

    expect(sortDiaryEntries(entries).map((e) => e.id)).toEqual(["season", "movie"]);
  });

  it("merges season and show entries into one chronological list", () => {
    const entries = [
      entry({ id: "season", mediaType: "season", watchedDate: "2020-05-01" }),
      entry({ id: "show", mediaType: "show", watchedDate: "2020-06-01" }),
    ];

    expect(sortDiaryEntries(entries).map((e) => e.id)).toEqual(["show", "season"]);
  });

  it("breaks watchedDate ties with createdAt descending", () => {
    const entries = [
      entry({ id: "earlier", watchedDate: "2020-01-01", createdAt: "2020-01-01T10:00:00Z" }),
      entry({ id: "later", watchedDate: "2020-01-01", createdAt: "2020-01-01T12:00:00Z" }),
    ];

    expect(sortDiaryEntries(entries).map((e) => e.id)).toEqual(["later", "earlier"]);
  });

  it("puts undated entries after every dated one, newest createdAt first", () => {
    const entries = [
      entry({ id: "undated-old", watchedDate: null, createdAt: "2026-01-01T00:00:00Z" }),
      entry({ id: "dated", watchedDate: "2019-01-01" }),
      entry({ id: "undated-new", watchedDate: null, createdAt: "2026-12-01T00:00:00Z" }),
    ];

    expect(sortDiaryEntries(entries).map((e) => e.id)).toEqual(["dated", "undated-new", "undated-old"]);
  });

  it("does not mutate the input array", () => {
    const entries = [
      entry({ id: "a", watchedDate: "2020-01-01" }),
      entry({ id: "b", watchedDate: "2022-06-15" }),
    ];
    const original = [...entries];

    sortDiaryEntries(entries);

    expect(entries).toEqual(original);
  });
});
