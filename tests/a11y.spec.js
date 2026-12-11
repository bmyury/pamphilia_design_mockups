// Accessibility (axe, WCAG 2.2 AA rules), keyboard and narrow-screen checks.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  "index.html", "home.html", "lms.html", "phase2.html", "traceability.html", "design-system.html",
  "instructor.html#dashboard", "instructor.html#setup", "instructor.html#process",
  "app.html#/setup", "app.html#/a", "app.html#/b", "app.html#/c", "app.html#/d/d1", "app.html#/d/d2", "app.html#/d/d3",
  "app.html#/e/P2", "app.html#/e/P5", "app.html#/f", "app.html#/f/claim/C1", "app.html#/g", "app.html#/h/S3",
  "app.html#/i/i1", "app.html#/i/i2", "app.html#/i/i3", "app.html#/i/i4",
  "app.html#/repository/materials/M1", "app.html#/repository/persons/PE1", "app.html#/repository/groups", "app.html#/repository/classifications",
  "app.html?project=pr-other-tenant",
];

test.beforeEach(async ({ page }) => {
  if (!test.info().title.startsWith("screenshots")) await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto("index.html");
  await page.evaluate(() => localStorage.clear());
});

for (const path of PAGES) {
  test(`axe: ${path}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("main")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
    expect(summary, summary.join("\n")).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("keyboard: stages, tabs and dialogue reachable without a mouse", async ({ page }) => {
  await page.goto("app.html#/a");
  await expect(page.locator(".stage-nav")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link").first()).toBeFocused();
  // Tab through until the stage B link is focused, then activate it
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement?.getAttribute("href") === "#/b")) break;
  }
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/b$/);
  // Drawer tabs: arrow keys move between tabs
  await page.locator("#tab-ai").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#tab-ins")).toHaveAttribute("aria-selected", "true");
  // Composer reachable via skip link
  await page.goto("app.html#/b");
  await page.reload();
  await expect(page.locator(".stage-nav")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#composer-text")).toBeFocused();
  await page.keyboard.type("What is a decomposition?");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator(".thread .msg-student").last()).toContainText("What is a decomposition?");
});

test("keyboard: help dialog opens and closes with Escape", async ({ page }) => {
  await page.goto("app.html#/a");
  await page.getByRole("button", { name: "Help" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#dlg-help")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#dlg-help")).toBeHidden();
});

for (const width of [375, 768]) {
  test(`narrow: ${width}px layout`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("app.html#/e/P2");
    await expect(page.locator("main#main")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator("#dialogue")).toBeHidden();
    await page.getByRole("button", { name: "Dialogue" }).click();
    await expect(page.locator("#dialogue")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#dialogue")).toBeHidden();
    if (width === 375) {
      await expect(page.locator("#stage-nav")).toBeHidden();
      await page.getByRole("button", { name: "Stages" }).click();
      await expect(page.locator("#stage-nav")).toBeVisible();
    }
    await page.screenshot({ path: `screenshots/app-${width}.png` });
  });
}

test("narrow: static pages have no horizontal overflow at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const p of ["index.html", "home.html", "phase2.html", "traceability.html", "design-system.html", "instructor.html#process"]) {
    await page.goto(p);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, p).toBeLessThanOrEqual(0);
  }
});

test("design tokens meet contrast thresholds", async ({ page }) => {
  await page.goto("design-system.html");
  await expect(page.locator("#contrast tbody tr")).not.toHaveCount(0);
  await expect(page.locator("#contrast tbody")).not.toContainText("Fail");
});

test("screenshots: desktop and embedded", async ({ page }) => {
  for (const [name, path] of [["landing", "index.html"], ["stage-a", "app.html#/a"], ["stage-d2", "app.html#/d/d2"], ["stage-e", "app.html#/e/P2"], ["claim", "app.html#/f/claim/C1"], ["write", "app.html#/h/S3"], ["instructor", "instructor.html#process"], ["lms", "lms.html"]]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `screenshots/${name}-1440.png` });
  }
});
