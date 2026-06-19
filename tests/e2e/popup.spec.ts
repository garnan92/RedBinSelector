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

async function openPopupFile(): Promise<{ browser: BrowserContext; page: Page }> {
  const browser = await launchWithExtension();
  const page = await browser.newPage();
  await page.goto(`file://${DIST}/popup/popup.html`);
  return { browser, page };
}

async function openPopupExt(): Promise<{ browser: BrowserContext; page: Page }> {
  const browser = await launchWithExtension();
  const base = await getExtensionBaseUrl(browser);
  const page = await browser.newPage();
  await page.goto(`${base}/popup/popup.html`);
  await page.waitForLoadState("domcontentloaded");
  return { browser, page };
}

async function showWLActions(page: Page) {
  await page.evaluate(() => {
    document.getElementById("btn-open-wl")!.classList.add("hidden");
    const wl = document.getElementById("wl-actions")!;
    wl.classList.remove("hidden");
    wl.classList.add("flex");
  });
}

test.describe("Popup — structure and initial state", () => {
  test("popup loads and shows RedBin Selector", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("h1")).toContainText("RedBin Selector");
    await browser.close();
  });

  test("shows version", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("text=v1.0.0")).toBeVisible();
    await browser.close();
  });

  test("shows Open Watch Later button when not on Watch Later", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("#btn-open-wl")).toBeVisible();
    await browser.close();
  });

  test("wl-actions hidden by default", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("#wl-actions")).toBeHidden();
    await browser.close();
  });

  test("logo image renders", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("img[alt='RedBin Selector logo']")).toBeVisible();
    await browser.close();
  });

  test("status card exists", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("#status-card")).toBeVisible();
    await browser.close();
  });

  test("Donate with PayPal button visible in main popup", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("#btn-donate")).toBeVisible();
    await browser.close();
  });

  test("progress card hidden by default", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("#progress-card")).toBeHidden();
    await browser.close();
  });

  test("modal overlay hidden by default", async () => {
    const { browser, page } = await openPopupFile();
    await expect(page.locator("#modal-overlay")).toBeHidden();
    await browser.close();
  });

  test("cancel button exists in progress card", async () => {
    const { browser, page } = await openPopupFile();
    await page.evaluate(() => {
      document.getElementById("progress-card")!.classList.remove("hidden");
    });
    await expect(page.locator("#btn-cancel")).toBeVisible();
    await browser.close();
  });

  test("pause button exists in progress card", async () => {
    const { browser, page } = await openPopupFile();
    await page.evaluate(() => {
      document.getElementById("progress-card")!.classList.remove("hidden");
    });
    await expect(page.locator("#btn-pause")).toBeVisible();
    await browser.close();
  });

  test("progress bar starts at 0%", async () => {
    const { browser, page } = await openPopupFile();
    await page.evaluate(() => {
      document.getElementById("progress-card")!.classList.remove("hidden");
    });
    const style = await page.locator("#progress-bar").getAttribute("style");
    expect(style).toContain("0%");
    await browser.close();
  });
});

test.describe("Popup — WL actions visible", () => {
  test("shows Delete All when Watch Later actions are visible", async () => {
    const { browser, page } = await openPopupFile();
    await showWLActions(page);
    await expect(page.locator("#btn-delete-all")).toBeVisible();
    await browser.close();
  });

  test("shows Selector Mode when Watch Later actions are visible", async () => {
    const { browser, page } = await openPopupFile();
    await showWLActions(page);
    await expect(page.locator("#btn-selector-mode")).toBeVisible();
    await browser.close();
  });
});

test.describe("Popup — modal interactions (chrome-extension:// context)", () => {
  test("confirmation modal opens on Delete All click", async () => {
    const { browser, page } = await openPopupExt();
    await showWLActions(page);
    await page.locator("#btn-delete-all").click();
    await expect(page.locator("#modal-overlay")).toBeVisible();
    await browser.close();
  });

  test("modal Cancel button closes modal", async () => {
    const { browser, page } = await openPopupExt();
    await showWLActions(page);
    await page.locator("#btn-delete-all").click();
    await expect(page.locator("#modal-overlay")).toBeVisible();
    await page.locator("#modal-cancel").click();
    await expect(page.locator("#modal-overlay")).toBeHidden();
    await browser.close();
  });

  test("modal shows Delete Everything button", async () => {
    const { browser, page } = await openPopupExt();
    await showWLActions(page);
    await page.locator("#btn-delete-all").click();
    await expect(page.locator("#modal-confirm")).toBeVisible();
    await expect(page.locator("#modal-confirm")).toContainText("Delete Everything");
    await browser.close();
  });

  test("donation section exists inside modal", async () => {
    const { browser, page } = await openPopupExt();
    await showWLActions(page);
    await page.locator("#btn-delete-all").click();
    await expect(page.locator("#modal-overlay")).toContainText("Enjoying RedBin Selector");
    await browser.close();
  });

  test("Donate with PayPal button exists in modal", async () => {
    const { browser, page } = await openPopupExt();
    await showWLActions(page);
    await page.locator("#btn-delete-all").click();
    await expect(page.locator("#modal-donate")).toBeVisible();
    await browser.close();
  });

  test("modal donate button contains PayPal text", async () => {
    const { browser, page } = await openPopupExt();
    await showWLActions(page);
    await page.locator("#btn-delete-all").click();
    await expect(page.locator("#modal-donate")).toContainText("PayPal");
    await browser.close();
  });
});
