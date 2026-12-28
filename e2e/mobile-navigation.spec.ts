import { expect, test, type Page } from "@playwright/test";
import { createTestUser, deleteTestUser, logIn } from "./helpers";

// The narrowest phone width the layout supports.
test.use({ viewport: { width: 360, height: 740 } });

const tabBar = (page: Page) => page.getByRole("navigation", { name: "Main tabs" });

const expectNoHorizontalOverflow = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
};

test("signed-in users move between the main pages with the tab bar", async ({ page }) => {
  const user = await createTestUser();

  try {
    await logIn(page, user.email);
    await expect(tabBar(page)).toBeVisible();
    // Home is behind the logo, so no tab is current there.
    await expect(tabBar(page).locator("[aria-current]")).toHaveCount(0);
    await expectNoHorizontalOverflow(page);

    const tabs = [
      { name: "Search", path: "/search" },
      { name: "Discover", path: "/discover" },
      { name: "Watchlist", path: `/user/${user.username}/watchlist` },
      { name: "Diary", path: "/diary" },
      { name: "Profile", path: `/user/${user.username}` },
    ];

    for (const { name, path } of tabs) {
      await tabBar(page).getByRole("link", { name }).click();
      await expect(page).toHaveURL((url) => url.pathname === path);
      await expect(tabBar(page).locator("[aria-current]")).toHaveText([name]);
      await expectNoHorizontalOverflow(page);
    }

    // Scrolled to the end, the footer sits above the bar, not behind it.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const bar = (await tabBar(page).boundingBox())!;
    const footer = (await page.getByRole("contentinfo").boundingBox())!;
    expect(footer.y + footer.height).toBeLessThanOrEqual(bar.y + 1);
  } finally {
    await deleteTestUser(user);
  }
});

test("signed-in users log out from settings", async ({ page }) => {
  const user = await createTestUser();

  try {
    await logIn(page, user.email);
    await expect(tabBar(page)).toBeVisible();

    await page.goto("/settings");
    // The navbar's own Log out button is hidden at this width.
    await page.getByRole("button", { name: "Log out" }).click();

    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
    await expect(tabBar(page)).toBeHidden();
  } finally {
    await deleteTestUser(user);
  }
});

test("guests keep the top navbar and get no tab bar", async ({ page }) => {
  await page.goto("/discover");

  await expect(page.getByRole("link", { name: "Sign up", exact: true }).first()).toBeVisible();
  await expect(tabBar(page)).toBeHidden();
  await expectNoHorizontalOverflow(page);
});
