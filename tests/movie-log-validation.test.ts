import { describe, it, expect, vi, afterEach } from "vitest";
import { watchedDateInput } from "@/lib/validation/log-fields";
import { movieLogSchema } from "@/lib/validation/movie-log";

const validInput = {
  tmdbMovieId: "603",
  review: "",
  watchedDate: "2020-01-01",
};

describe("movieLogSchema", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("accepts valid input and coerces types", () => {
    const result = movieLogSchema.safeParse(validInput);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        tmdbMovieId: 603,
        review: undefined,
        watchedDate: "2020-01-01",
      });
    }
  });

  it("rejects a watched date in the future", () => {
    const future = new Date();
    future.setFullYear(future.getFullYear() + 1);
    const result = movieLogSchema.safeParse({
      ...validInput,
      watchedDate: future.toISOString().slice(0, 10),
    });
    expect(result.success).toBe(false);
  });

  it.each([
    ["2026-12-27T23:00:00Z", "2026-12-28", true], // 03:00 on the 28th in UTC+4
    ["2026-12-27T10:00:00Z", "2026-12-28", true], // midnight in UTC+14
    ["2026-12-27T09:59:59Z", "2026-12-28", false], // still the 27th everywhere
    ["2026-12-27T23:00:00Z", "2026-12-29", false],
  ])("at %s, a watched date of %s is accepted: %s", (now, watchedDate, accepted) => {
    vi.useFakeTimers({ now: new Date(now) });
    expect(movieLogSchema.safeParse({ ...validInput, watchedDate }).success).toBe(accepted);
  });

  it("rejects a date that doesn't exist", () => {
    expect(movieLogSchema.safeParse({ ...validInput, watchedDate: "2020-13-45" }).success).toBe(false);
  });

  it("keeps a non-empty review after trimming", () => {
    const result = movieLogSchema.safeParse({ ...validInput, review: "  great movie  " });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.review).toBe("great movie");
    }
  });

  it("rejects a review over the max length", () => {
    const result = movieLogSchema.safeParse({ ...validInput, review: "a".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("accepts a log without a date", () => {
    const result = movieLogSchema.safeParse({ ...validInput, watchedDate: null });
    expect(result.success && result.data.watchedDate).toBeNull();
  });

  it("still rejects a malformed or empty date when one is given", () => {
    for (const watchedDate of ["", "01/01/2020", "2020-1-1"]) {
      expect(movieLogSchema.safeParse({ ...validInput, watchedDate }).success).toBe(false);
    }
  });
});

describe("watchedDateInput", () => {
  const form = (fields: Record<string, string>) => {
    const formData = new FormData();
    for (const [key, value] of Object.entries(fields)) formData.set(key, value);
    return formData;
  };

  it("reads the date when Add to diary is ticked", () => {
    expect(watchedDateInput(form({ hasWatchedDate: "on", watchedDate: "2023-04-01" }))).toBe("2023-04-01");
  });

  it("ignores any date when the box is unticked", () => {
    expect(watchedDateInput(form({ watchedDate: "2023-04-01" }))).toBeNull();
    expect(watchedDateInput(form({}))).toBeNull();
  });

  it("reads a ticked box with no date as empty, which the schema rejects", () => {
    const watchedDate = watchedDateInput(form({ hasWatchedDate: "on" }));
    expect(watchedDate).toBe("");
    expect(movieLogSchema.safeParse({ ...validInput, watchedDate }).success).toBe(false);
  });
});
