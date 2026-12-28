import { expect, test } from "@playwright/test";

// Browsers report every resource the Content Security Policy blocks as a
// console error, and a blocked script would leave the page without React.
for (const path of ["/", "/login", "/discover", "/search?q=matrix", "/movie/603", "/tv/1399"]) {
  test(`${path} sends security headers and breaks none of its own content`, async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("Content Security Policy")) violations.push(message.text());
    });

    const response = await page.goto(path, { waitUntil: "networkidle" });
    const headers = response!.headers();

    expect(headers["content-security-policy"]).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic';/);
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(violations).toEqual([]);
  });
}
