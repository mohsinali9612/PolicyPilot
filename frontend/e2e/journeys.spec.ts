import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectAccessible(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
}

// Every test fails if the page does something the Content-Security-Policy blocks.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) =>
      console.error(`CSP ${e.violatedDirective} ${e.blockedURI.slice(0, 40)}`),
    );
  });
  page.on("console", (m) => expect.soft(m.text()).not.toMatch(/^CSP /));
});

// Names the offending elements, so a failure says what overflowed.
const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= width) return [];
    return [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > width + 1)
      .map((el) => `${location.pathname} ${el.tagName}.${el.className} "${el.textContent?.slice(0, 30)}"`);
  })).toEqual([]);

test("overview → search → details → eligibility → result → activity", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Make more confident decisions about every purchase.");
  await expectAccessible(page);
  await page.getByLabel("Retailer name").fill("example");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /Example Store/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Example Store");
  await expectAccessible(page);

  await page.getByRole("link", { name: "Check return eligibility" }).click();
  await expect(page.getByText("Example Store")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter the purchase date.")).toBeVisible();
  await page.getByLabel("Purchase date").fill("2026-12-20");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Item condition (optional)").selectOption("opened");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: /Review & Confirm/ })).toBeFocused();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Check eligibility" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This purchase appears to be within the return window.");
  await expectAccessible(page);
  await noSideScroll(page);

  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This result is no longer available.");

  await page.getByRole("link", { name: "My Activity" }).click();
  await expect(page.getByText("2 of 2 entries")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Clear activity" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Clear activity" }).click();
  await expect(page.getByRole("heading", { name: "Your activity will appear here." })).toBeVisible();
});

test("price check: pick retailer in the wizard, edit, submit once", async ({ page }) => {
  let submissions = 0;
  page.on("request", (r) => { if (r.url().endsWith("/price-adjustment/assess")) submissions++; });
  await page.goto("/price-adjustment");
  await page.getByLabel("Retailer name").fill("example");
  await page.getByLabel("Retailer name").press("Enter");
  await page.getByRole("button", { name: /Example Store/ }).click();
  await page.getByLabel("Purchase date").fill("2026-12-20");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/Price you paid/).fill("100");
  await page.getByLabel(/Price now/).fill("80");
  await page.getByRole("button", { name: "Continue" }).click();
  expect(submissions).toBe(0);
  await page.getByRole("button", { name: /Edit Purchase Information/ }).click();
  await expect(page.getByLabel("Purchase date")).toHaveValue("2026-12-20");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel(/Price now/)).toHaveValue("80");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Check price adjustment" }).click();
  await expect(page.getByText("Final-sale items are excluded.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A potential price-adjustment opportunity was identified.");
  expect(submissions).toBe(1);
  await expectAccessible(page);
  await noSideScroll(page);
});

test("errors are not presented as results", async ({ page }) => {
  await page.goto("/retailers?q=nothing");
  await expect(page.getByRole("heading", { name: "No matching retailer" })).toBeVisible();
  await page.goto("/retailers/unknown_store");
  await expect(page.getByRole("alert")).toContainText("That retailer was not found.");
  await expectAccessible(page);
});

test("MCP workbench lists only reviewed tools and runs one", async ({ page, isMobile }) => {
  await page.goto("/developer/mcp-lab");
  await expect(page.getByText("3 tools discovered, 2 approved, 1 excluded.")).toBeVisible();
  await expect(page.getByRole("button", { name: "start_return" })).toHaveCount(0);
  await page.getByRole("button", { name: "find_store" }).click();
  await page.getByRole("button", { name: "Execute" }).click();
  await expect(page.getByText("This field is required.")).toBeVisible();
  await page.getByLabel("query (required)").fill("example");
  await page.getByRole("button", { name: "Execute" }).click();
  await expect(page.getByLabel("Raw JSON")).toContainText("example_store");
  if (isMobile) await expect(page.getByRole("button", { name: "output", exact: true })).toHaveAttribute("aria-current", "true");
  await expectAccessible(page);
  await noSideScroll(page);
});

test("about page and 320px reflow", async ({ page }) => {
  await page.goto("/about");
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/retailers/example_store", "/eligibility", "/history", "/about", "/developer/mcp-lab"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await noSideScroll(page);
  }
});
