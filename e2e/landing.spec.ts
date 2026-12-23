import { test, expect } from "@playwright/test";
import { createTestUser, deleteTestUser, logInAndWait } from "./helpers";

test("guests see the landing page and can head to sign up", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Every movie. Every show. Every season." }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Start logging" }).click();
  await expect(page).toHaveURL(/\/signup$/);
});

test("signed-in users keep their personal home page", async ({ page }) => {
  const user = await createTestUser();

  try {
    await logInAndWait(page, user.email);
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: `Welcome back, ${user.username}` }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Start logging" })).toHaveCount(0);
  } finally {
    await deleteTestUser(user);
  }
});
