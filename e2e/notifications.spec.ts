import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import {
  adminClient,
  createTestUser,
  deleteTestUser,
  logInAndWait,
  PASSWORD,
  type TestUser,
} from "./helpers";

const THE_MATRIX_TMDB_ID = 603;

/** Acts as a user through the API, the way their own browser would. */
const signedInClient = async (user: TestUser) => {
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  const { error } = await client.auth.signInWithPassword({ email: user.email, password: PASSWORD });
  if (error) throw error;
  return client;
};

const bell = (page: Page, unread: number) =>
  page.getByRole("link", {
    name: unread > 0 ? `Notifications, ${unread} unread` : "Notifications",
    exact: true,
  });

/** Logs in and waits until the bell is subscribed, so no live event is missed. */
const logInAndListen = async (page: Page, user: TestUser) => {
  const joined = new Promise<void>((resolve) => {
    page.on("websocket", (socket) => {
      socket.on("framereceived", ({ payload }) => {
        // Sent once Postgres changes are flowing, after the channel itself has joined.
        if (String(payload).includes("Subscribed to PostgreSQL")) resolve();
      });
    });
  });
  await logInAndWait(page, user.email);
  await joined;
};

test("a new follower shows up live, and opening the page marks it as read", async ({ page }) => {
  const alice = await createTestUser();
  const bob = await createTestUser();

  try {
    await logInAndListen(page, alice);
    await expect(bell(page, 0)).toBeVisible();

    const asBob = await signedInClient(bob);
    const { error } = await asBob
      .from("follows")
      .insert({ follower_id: bob.id, following_id: alice.id });
    expect(error).toBeNull();

    // No reload in between.
    await expect(bell(page, 1)).toBeVisible();
    await expect(page.getByText(`${bob.username} followed you`)).toBeVisible();

    await bell(page, 1).click();
    await expect(page.getByRole("main").getByRole("listitem")).toContainText(
      `${bob.username} followed you`,
    );
    await expect(bell(page, 0)).toBeVisible();

    await page.reload();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1);
    await expect(bell(page, 0)).toBeVisible();

    await asBob.from("follows").delete().eq("follower_id", bob.id);
    await page.reload();
    await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(0);
  } finally {
    await deleteTestUser(alice);
    await deleteTestUser(bob);
  }
});

test("a like of the viewer's review is a notification, not feed activity", async ({ page }) => {
  const alice = await createTestUser();
  const bob = await createTestUser();

  try {
    // Alice follows Bob, so his activity is in her feed.
    await adminClient.from("follows").insert({ follower_id: alice.id, following_id: bob.id });
    const { data: review, error } = await adminClient
      .from("movie_logs")
      .insert({ user_id: alice.id, tmdb_movie_id: THE_MATRIX_TMDB_ID, rating: 5, review: "Whoa." })
      .select("id")
      .single();
    if (error) throw error;
    await adminClient
      .from("watchlist")
      .insert({ user_id: bob.id, tmdb_id: THE_MATRIX_TMDB_ID, media_type: "movie" });
    const asBob = await signedInClient(bob);
    const like = await asBob
      .from("review_likes")
      .insert({ user_id: bob.id, movie_log_id: review.id });
    expect(like.error).toBeNull();

    await logInAndWait(page, alice.email);
    await expect(page.getByText(`${bob.username} added The Matrix to their watchlist`)).toBeVisible();
    await expect(page.getByText(/liked/)).toHaveCount(0);

    await bell(page, 1).click();
    const item = page.getByRole("main").getByRole("listitem");
    await expect(item).toContainText(`${bob.username} liked your review of The Matrix`);
    await expect(item).toContainText("Whoa.");
  } finally {
    await deleteTestUser(alice);
    await deleteTestUser(bob);
  }
});

test("guests can't open notifications", async ({ page }) => {
  await page.goto("/notifications");
  await expect(page).toHaveURL(/\/login$/);
});
