import { test, expect } from "@playwright/test";
import { createTestUser, deleteTestUser, logInAndWait } from "./helpers";

test("guests see the landing page and can head to sign up", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Every movie. Every show. Every season." }),
  ).toBeVisible();

  // The final call to action repeats this link at the bottom; use the hero's.
  await page.locator('[data-chapter="0"]').getByRole("link", { name: "Start logging" }).click();
  await expect(page).toHaveURL(/\/signup$/);
});

// Scrolls the whole page, through every chapter and back, with the 3D scene running.
test("the landing page mounts the 3D scene and scrolls without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Desktop Chromium has WebGL, so this runs the full 3D scene.
  await expect(page.locator("canvas")).toHaveCount(1);
  await page.mouse.wheel(0, 20_000);
  await page.waitForTimeout(1_000);
  await page.mouse.wheel(0, -20_000);
  await page.waitForTimeout(500);

  expect(errors).toEqual([]);
});

test("with reduced motion the landing page shows a static poster collage, no 3D", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("main img").first()).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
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
