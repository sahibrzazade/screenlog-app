import { test, expect } from "@playwright/test";
import { adminClient, createTestUser, deleteTestUser, logInAndWait, logViaModal } from "./helpers";

const THE_MATRIX_TMDB_ID = 603;
const FIGHT_CLUB_TMDB_ID = 550;

const movieLogDates = async (userId: string, tmdbMovieId: number) => {
  const { data, error } = await adminClient
    .from("movie_logs")
    .select("watched_date")
    .eq("user_id", userId)
    .eq("tmdb_movie_id", tmdbMovieId);
  if (error) throw error;
  return data.map((row) => row.watched_date);
};

test("marking watched or rating from the card logs no date and stays out of the diary", async ({ page }) => {
  const user = await createTestUser();

  try {
    await logInAndWait(page, user.email);

    await page.goto(`/movie/${THE_MATRIX_TMDB_ID}`);
    await page.getByRole("button", { name: "Mark as watched" }).click();
    await expect(page.getByRole("button", { name: "Watched", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(await movieLogDates(user.id, THE_MATRIX_TMDB_ID)).toEqual([null]);

    await page.goto(`/movie/${FIGHT_CLUB_TMDB_ID}`);
    // The modal is closed, so the only star radios in the tree are the card's.
    await page.getByRole("radio", { name: "Rate 4 out of 5 stars", exact: true }).check({ force: true });
    await expect(page.getByText("Rating saved", { exact: true })).toBeVisible();
    expect(await movieLogDates(user.id, FIGHT_CLUB_TMDB_ID)).toEqual([null]);

    await page.goto("/diary");
    await expect(page.getByText("Nothing logged yet.")).toBeVisible();

    // Still watched titles: the home page counts both.
    await page.goto("/");
    await expect(page.getByText("2 films", { exact: true })).toBeVisible();
  } finally {
    await deleteTestUser(user);
  }
});

test("a dated log goes into the diary, and unticking Add to diary takes it out", async ({ page }) => {
  const user = await createTestUser();

  try {
    await logInAndWait(page, user.email);

    await page.goto(`/movie/${THE_MATRIX_TMDB_ID}`);
    await logViaModal(page, { date: "2023-04-01" });

    await page.goto("/diary");
    await expect(page.getByRole("region", { name: "April 2023" })).toContainText("The Matrix");

    await page.goto(`/movie/${THE_MATRIX_TMDB_ID}`);
    await page.getByRole("button", { name: "Edit review" }).click();
    const modal = page.getByRole("dialog");
    await expect(modal.getByLabel("Add to diary")).toBeChecked();
    await modal.getByLabel("Add to diary").uncheck();
    await expect(modal.getByLabel("Watched date")).toBeDisabled();
    await modal.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved", { exact: true })).toBeVisible();

    expect(await movieLogDates(user.id, THE_MATRIX_TMDB_ID)).toEqual([null]);

    await page.goto("/diary");
    await expect(page.getByText("Nothing logged yet.")).toBeVisible();
  } finally {
    await deleteTestUser(user);
  }
});
