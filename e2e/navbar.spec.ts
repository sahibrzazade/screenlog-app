import { expect, test, type Page } from "@playwright/test";
import { createTestUser, deleteTestUser, logInAndWait, type TestUser } from "./helpers";

// Phone widths are covered by mobile-navigation.spec.ts.
const dock = (page: Page) => page.getByRole("navigation", { name: "Main tabs" });
const menuButton = (page: Page) => page.getByRole("button", { name: "Account menu" });

let user: TestUser;

test.beforeEach(async () => {
  user = await createTestUser();
});

test.afterEach(async () => {
  await deleteTestUser(user);
});

test("the dock is centered, clear of the footer and marks the current page", async ({ page }) => {
  await logInAndWait(page, user.email);

  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const bar = (await dock(page).boundingBox())!;
    expect(Math.abs(bar.x + bar.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    const footer = (await page.getByRole("contentinfo").boundingBox())!;
    expect(footer.y + footer.height).toBeLessThanOrEqual(bar.y + 1);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }

  const tabs = [
    { name: "Search", path: "/search" },
    { name: "Discover", path: "/discover" },
    { name: "Watchlist", path: `/user/${user.username}/watchlist` },
    { name: "Diary", path: "/diary" },
    { name: "Profile", path: `/user/${user.username}` },
  ];
  for (const { name, path } of tabs) {
    await dock(page).getByRole("link", { name }).click();
    await expect(page).toHaveURL((url) => url.pathname === path);
    await expect(dock(page).locator("[aria-current]")).toHaveText([name]);
  }
});

test("settings and logging out work from the account menu by keyboard", async ({ page }) => {
  await logInAndWait(page, user.email);
  const logOut = page.getByRole("banner").getByRole("button", { name: "Log out" });

  await menuButton(page).focus();
  await page.keyboard.press("Enter");
  await expect(logOut).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(logOut).toBeHidden();
  await expect(menuButton(page)).toBeFocused();

  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/settings$/);
  await expect(logOut).toBeHidden();

  await menuButton(page).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(logOut).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await expect(dock(page)).toBeHidden();
});
