import { test, expect, type Page } from "@playwright/test";
import { createTestUser, deleteTestUser, logInAndWait } from "./helpers";

// Strings found only in these libraries' code, so a script that contains one
// carries the library.
const LANDING_LIBRARIES = {
  three: "WebGLRenderer",
  gsap: "ScrollTrigger",
  lenis: "lenis",
};

/** Starts recording every script the page loads; call the result to check them. */
const recordScripts = (page: Page) => {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      bodies.push(response.text().catch(() => ""));
    }
  });
  return async () => {
    const code = (await Promise.all(bodies)).join("\n");
    return Object.fromEntries(
      Object.entries(LANDING_LIBRARIES).map(([library, signature]) => [
        library,
        code.includes(signature),
      ]),
    );
  };
};

test("signed-in pages never load the landing page's 3D and animation libraries", async ({
  page: loginPage,
  context,
}) => {
  // Five full page loads, next to the 3D tests running in parallel.
  test.setTimeout(60_000);
  const user = await createTestUser();

  try {
    // The guest login page prefetches the landing page (its logo links to
    // `/`), so log in first, then load the signed-in pages fresh.
    await logInAndWait(loginPage, user.email);
    const page = await context.newPage();
    const loaded = recordScripts(page);

    for (const path of [
      "/",
      "/diary",
      "/discover",
      "/watchlist",
      "/movie/550",
    ]) {
      // `load` waits for the page's scripts. Not "networkidle": prefetches
      // keep the network busy under load and it may never come.
      await page.goto(path, { waitUntil: "load" });
    }

    expect(await loaded()).toEqual({ three: false, gsap: false, lenis: false });
  } finally {
    await deleteTestUser(user);
  }
});

test("the guest landing page does load them, so the check above can fail", async ({
  page,
}) => {
  const loaded = recordScripts(page);

  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(1);

  expect(await loaded()).toEqual({ three: true, gsap: true, lenis: true });
});
