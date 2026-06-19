import { test, expect, chromium, BrowserContext, Page } from "@playwright/test";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(__dirname, "../../dist");
const ARGS = [
  `--disable-extensions-except=${DIST}`,
  `--load-extension=${DIST}`,
];

async function launchWithExtension(): Promise<BrowserContext> {
  return chromium.launchPersistentContext("", { headless: false, args: ARGS });
}

async function getExtensionBaseUrl(ctx: BrowserContext): Promise<string> {
  let sw = ctx.serviceWorkers()[0];
  if (!sw) sw = await ctx.waitForEvent("serviceworker", { timeout: 15000 });
  const id = new URL(sw.url()).hostname;
  return `chrome-extension://${id}`;
}

async function openOptionsFile(): Promise<{ browser: BrowserContext; page: Page }> {
  const browser = await launchWithExtension();
  const page = await browser.newPage();
  await page.goto(`file://${DIST}/options/options.html`);
  return { browser, page };
}

async function openOptionsExt(): Promise<{ browser: BrowserContext; page: Page }> {
  const browser = await launchWithExtension();
  const base = await getExtensionBaseUrl(browser);
  const page = await browser.newPage();
  await page.goto(`${base}/options/options.html`);
  await page.waitForLoadState("domcontentloaded");
  return { browser, page };
}

test.describe("Options Page — structure", () => {
  test("options page loads", async () => {
    const { browser, page } = await openOptionsFile();
    await expect(page.locator("h1")).toContainText("RedBin Selector");
    await browser.close();
  });

  test("shows Options subtitle", async () => {
    const { browser, page } = await openOptionsFile();
    await expect(page.locator("text=Options")).toBeVisible();
    await browser.close();
  });

  test("theme system option exists", async () => {
    const { browser, page } = await openOptionsFile();
    await expect(page.locator("#theme-system")).toBeVisible();
    await browser.close();
  });

  test("cleaning speed normal option exists", async () => {
    const { browser, page } = await openOptionsFile();
    await expect(page.locator("#speed-normal")).toBeVisible();
    await browser.close();
  });

  test("save button exists", async () => {
    const { browser, page } = await openOptionsFile();
    await expect(page.locator("#btn-save")).toBeVisible();
    await browser.close();
  });

});

test.describe("Options Page — form interactions", () => {
  test("theme can be changed to dark", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#theme-dark").check();
    await expect(page.locator("#theme-dark")).toBeChecked();
    await browser.close();
  });

  test("theme can be changed to light", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#theme-light").check();
    await expect(page.locator("#theme-light")).toBeChecked();
    await browser.close();
  });

  test("cleaning speed can be changed to fast", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#speed-fast").check();
    await expect(page.locator("#speed-fast")).toBeChecked();
    await browser.close();
  });

  test("cleaning speed can be changed to slow", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#speed-slow").check();
    await expect(page.locator("#speed-slow")).toBeChecked();
    await browser.close();
  });

  test("confirmation setting can be toggled off", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#confirm-before-cleaning").uncheck();
    await expect(page.locator("#confirm-before-cleaning")).not.toBeChecked();
    await browser.close();
  });

  test("confirmation setting can be toggled on", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#confirm-before-cleaning").uncheck();
    await page.locator("#confirm-before-cleaning").check();
    await expect(page.locator("#confirm-before-cleaning")).toBeChecked();
    await browser.close();
  });

  test("all three speed options are mutually exclusive", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#speed-slow").check();
    await page.locator("#speed-fast").check();
    await expect(page.locator("#speed-slow")).not.toBeChecked();
    await expect(page.locator("#speed-fast")).toBeChecked();
    await browser.close();
  });

  test("all three theme options are mutually exclusive", async () => {
    const { browser, page } = await openOptionsFile();
    await page.locator("#theme-dark").check();
    await page.locator("#theme-light").check();
    await expect(page.locator("#theme-dark")).not.toBeChecked();
    await expect(page.locator("#theme-light")).toBeChecked();
    await browser.close();
  });
});

test.describe("Options Page — save (chrome-extension:// context)", () => {
  test("save button shows confirmation message", async () => {
    const { browser, page } = await openOptionsExt();
    await page.locator("#btn-save").click();
    await expect(page.locator("#save-msg")).toBeVisible();
    await browser.close();
  });

  test("save message disappears after timeout", async () => {
    const { browser, page } = await openOptionsExt();
    await page.locator("#btn-save").click();
    await expect(page.locator("#save-msg")).toBeVisible();
    await expect(page.locator("#save-msg")).toBeHidden({ timeout: 4000 });
    await browser.close();
  });
});
