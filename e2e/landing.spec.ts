import { test, expect, type Page } from "@playwright/test";
import { createTestUser, deleteTestUser, logInAndWait } from "./helpers";

// The scroll story's chapters, in page order.
const CHAPTERS = [
  { id: "log", heading: "Log it in seconds." },
  { id: "tv", heading: "Rate every season on its own." },
  { id: "diary", heading: "Every watch, in order." },
  { id: "lists", heading: "Keep track of what's next." },
  { id: "social", heading: "See what your friends are watching." },
  { id: "start", heading: "Start your diary today." },
];

/** Brings a chapter's stage on screen and returns its heading. */
const showChapter = async (page: Page, id: string, heading: string) => {
  // While a chapter streams in, its fallback and the still hidden real section
  // share an id for a moment. Wait for the swap: it detaches the fallback,
  // which would fail a scroll that had already started on it.
  const section = page.locator(`section#${id}`);
  await expect(section).toHaveCount(1);
  await section.scrollIntoViewIfNeeded();
  // Scroll on into the chapter's hold, where its stage sticks to the viewport.
  await page.mouse.wheel(0, 400);
  return section.getByRole("heading", { level: 2, name: heading });
};

test("guests see the landing page and can head to sign up", async ({
  page,
}) => {
  await page.goto("/");
  // Served through the proxy's rewrite: the address stays `/`.
  await expect(page).toHaveURL(/\/$/);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Every movie. Every show. Every season.",
    }),
  ).toBeVisible();

  // The final call to action repeats this link at the bottom; use the hero's.
  await page
    .locator('[data-chapter="0"]')
    .getByRole("link", { name: "Start logging" })
    .click();
  await expect(page).toHaveURL(/\/signup$/);
});

// Scrolls the whole page, through every chapter and back, with the 3D scene running.
test("the landing page mounts the 3D scene and scrolls without console errors", async ({
  page,
}) => {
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

test("every chapter shows its heading, and its posters load, with the 3D scene running", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(1);

  for (const { id, heading } of CHAPTERS) {
    await expect(await showChapter(page, id, heading)).toBeVisible();
    // Every poster the chapter shows must actually render. Broken data (an
    // empty list) or a CORS clash with the scene's textures shows up here.
    // One page call per check, not one per image: with the 3D scene drawn
    // in software, every round trip to the page is slow.
    await expect
      .poll(
        () =>
          page
            .locator(`section#${id} img`)
            .evaluateAll((images: HTMLImageElement[]) =>
              images
                .filter((img) => !img.complete || img.naturalWidth === 0)
                .map((img) => img.src),
            ),
        { message: `${id} posters that did not load` },
      )
      .toEqual([]);
  }

  // The cards are built on the day's TMDB posters, so they have some to show.
  await expect(page.locator("section#diary img")).toHaveCount(5);
  await expect(page.locator("section#lists img")).toHaveCount(12);
});

test("with reduced motion every chapter shows at once, without animating in", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  for (const { id, heading } of CHAPTERS) {
    const title = await showChapter(page, id, heading);
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS("opacity", "1");
  }
});

test("the keyboard reaches every call to action, in page order", async ({
  page,
}) => {
  await page.goto("/");

  // Tab through the page, noting each link focused inside the landing page.
  const reached: string[] = [];
  for (let press = 0; press < 40 && reached.length < 5; press++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      return element instanceof HTMLAnchorElement && element.closest("main")
        ? `${element.textContent?.trim()} → ${element.getAttribute("href")}`
        : null;
    });
    if (focused) reached.push(focused);
  }

  expect(reached).toEqual([
    "Start logging → /signup",
    "Browse titles → /discover",
    "Log in → /login",
    "Start logging → /signup",
    "Log in → /login",
  ]);
});

test("with reduced motion the landing page shows a static poster collage, no 3D", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("main img").first()).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("the landing route has one address: opening it directly goes back to /", async ({
  page,
}) => {
  await page.goto("/welcome");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Every movie. Every show. Every season.",
  );
});

test("signed-in users opening the landing route get their home page", async ({
  page,
}) => {
  const user = await createTestUser();

  try {
    await logInAndWait(page, user.email);
    await page.goto("/welcome");

    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: `Welcome back, ${user.username}`,
      }),
    ).toBeVisible();
  } finally {
    await deleteTestUser(user);
  }
});

test("signed-in users keep their personal home page", async ({ page }) => {
  const user = await createTestUser();

  try {
    await logInAndWait(page, user.email);
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: `Welcome back, ${user.username}`,
      }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Start logging" })).toHaveCount(
      0,
    );
  } finally {
    await deleteTestUser(user);
  }
});
