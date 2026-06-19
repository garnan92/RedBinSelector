import { describe, it, expect } from "vitest";
import {
  WATCH_LATER_URL,
  PAYPAL_DONATION_URL,
  VIDEO_RENDERER_SELECTOR,
  YOUTUBE_MENU_BUTTON_SELECTOR,
  YOUTUBE_MENU_ITEM_SELECTOR,
  YOUTUBE_THUMBNAIL_SELECTOR,
  CHECKBOX_CLASS,
  CHECKBOX_SELECTOR,
  FLOATING_PANEL_ID,
  FLOATING_PANEL_COUNT_ID,
  FLOATING_PANEL_SELECT_ALL_ID,
  FLOATING_PANEL_CLEAR_ID,
  FLOATING_PANEL_DELETE_ID,
  FLOATING_PANEL_EXIT_ID,
  SPEED_DELAYS,
  MENU_CLOSE_DELAY_MS,
  SAVE_MESSAGE_DURATION_MS,
  SCROLL_STEP_PX,
  MAX_CONSECUTIVE_FAILURES,
  CHECKBOX_Z_INDEX,
  FLOATING_PANEL_Z_INDEX,
  FLOATING_PANEL_TOP,
  FLOATING_PANEL_RIGHT,
  FLOATING_PANEL_WIDTH,
  FLOATING_PANEL_BORDER_RADIUS,
  FLOATING_PANEL_PADDING,
  COLOR_BLACK,
  COLOR_SURFACE,
  COLOR_SURFACE_SOFT,
  COLOR_BORDER,
  COLOR_RED,
  COLOR_WHITE,
  COLOR_MUTED,
} from "../../src/shared/constants";

describe("URL constants", () => {
  it("WATCH_LATER_URL points to WL playlist", () => {
    expect(WATCH_LATER_URL).toContain("youtube.com/playlist");
    expect(WATCH_LATER_URL).toContain("list=WL");
  });

  it("PAYPAL_DONATION_URL is a URL string", () => {
    expect(PAYPAL_DONATION_URL).toContain("paypal.com");
  });

  it("PAYPAL_DONATION_URL starts with https", () => {
    expect(PAYPAL_DONATION_URL).toMatch(/^https:\/\//);
  });
});

describe("DOM selector constants", () => {
  const nonEmpty = [
    ["VIDEO_RENDERER_SELECTOR", VIDEO_RENDERER_SELECTOR],
    ["YOUTUBE_MENU_BUTTON_SELECTOR", YOUTUBE_MENU_BUTTON_SELECTOR],
    ["YOUTUBE_MENU_ITEM_SELECTOR", YOUTUBE_MENU_ITEM_SELECTOR],
    ["YOUTUBE_THUMBNAIL_SELECTOR", YOUTUBE_THUMBNAIL_SELECTOR],
    ["CHECKBOX_CLASS", CHECKBOX_CLASS],
    ["CHECKBOX_SELECTOR", CHECKBOX_SELECTOR],
    ["FLOATING_PANEL_ID", FLOATING_PANEL_ID],
    ["FLOATING_PANEL_COUNT_ID", FLOATING_PANEL_COUNT_ID],
    ["FLOATING_PANEL_SELECT_ALL_ID", FLOATING_PANEL_SELECT_ALL_ID],
    ["FLOATING_PANEL_CLEAR_ID", FLOATING_PANEL_CLEAR_ID],
    ["FLOATING_PANEL_DELETE_ID", FLOATING_PANEL_DELETE_ID],
    ["FLOATING_PANEL_EXIT_ID", FLOATING_PANEL_EXIT_ID],
  ] as const;

  nonEmpty.forEach(([name, value]) => {
    it(`${name} is non-empty string`, () => {
      expect(typeof value).toBe("string");
      expect(value.length).toBeGreaterThan(0);
    });
  });

  it("CHECKBOX_SELECTOR is CSS selector for CHECKBOX_CLASS", () => {
    expect(CHECKBOX_SELECTOR).toBe(`.${CHECKBOX_CLASS}`);
  });

  it("VIDEO_RENDERER_SELECTOR targets ytd element", () => {
    expect(VIDEO_RENDERER_SELECTOR).toBe("ytd-playlist-video-renderer");
  });
});

describe("SPEED_DELAYS", () => {
  const speeds = ["slow", "normal", "fast"] as const;

  speeds.forEach((speed) => {
    describe(`speed: ${speed}`, () => {
      it("has click, menu, remove keys", () => {
        expect(SPEED_DELAYS[speed]).toHaveProperty("click");
        expect(SPEED_DELAYS[speed]).toHaveProperty("menu");
        expect(SPEED_DELAYS[speed]).toHaveProperty("remove");
      });

      it("all values are positive numbers", () => {
        expect(SPEED_DELAYS[speed].click).toBeGreaterThan(0);
        expect(SPEED_DELAYS[speed].menu).toBeGreaterThan(0);
        expect(SPEED_DELAYS[speed].remove).toBeGreaterThan(0);
      });
    });
  });

  it("slow > normal > fast (click delay)", () => {
    expect(SPEED_DELAYS.slow.click).toBeGreaterThan(SPEED_DELAYS.normal.click);
    expect(SPEED_DELAYS.normal.click).toBeGreaterThan(SPEED_DELAYS.fast.click);
  });

  it("slow > normal > fast (menu delay)", () => {
    expect(SPEED_DELAYS.slow.menu).toBeGreaterThan(SPEED_DELAYS.normal.menu);
    expect(SPEED_DELAYS.normal.menu).toBeGreaterThan(SPEED_DELAYS.fast.menu);
  });

  it("slow > normal > fast (remove delay)", () => {
    expect(SPEED_DELAYS.slow.remove).toBeGreaterThan(SPEED_DELAYS.normal.remove);
    expect(SPEED_DELAYS.normal.remove).toBeGreaterThan(SPEED_DELAYS.fast.remove);
  });
});

describe("timing constants", () => {
  it("MENU_CLOSE_DELAY_MS is positive number", () => {
    expect(MENU_CLOSE_DELAY_MS).toBeGreaterThan(0);
  });

  it("SAVE_MESSAGE_DURATION_MS is positive number", () => {
    expect(SAVE_MESSAGE_DURATION_MS).toBeGreaterThan(0);
  });

  it("SCROLL_STEP_PX is positive number", () => {
    expect(SCROLL_STEP_PX).toBeGreaterThan(0);
  });

  it("MAX_CONSECUTIVE_FAILURES is positive integer", () => {
    expect(MAX_CONSECUTIVE_FAILURES).toBeGreaterThan(0);
    expect(Number.isInteger(MAX_CONSECUTIVE_FAILURES)).toBe(true);
  });
});

describe("z-index constants", () => {
  it("both z-indexes are positive", () => {
    expect(CHECKBOX_Z_INDEX).toBeGreaterThan(0);
    expect(FLOATING_PANEL_Z_INDEX).toBeGreaterThan(0);
  });

  it("floating panel z-index is above checkbox z-index", () => {
    expect(FLOATING_PANEL_Z_INDEX).toBeGreaterThan(CHECKBOX_Z_INDEX);
  });
});

describe("floating panel dimension constants", () => {
  const pixelValues = [
    ["FLOATING_PANEL_TOP", FLOATING_PANEL_TOP],
    ["FLOATING_PANEL_RIGHT", FLOATING_PANEL_RIGHT],
    ["FLOATING_PANEL_WIDTH", FLOATING_PANEL_WIDTH],
    ["FLOATING_PANEL_BORDER_RADIUS", FLOATING_PANEL_BORDER_RADIUS],
    ["FLOATING_PANEL_PADDING", FLOATING_PANEL_PADDING],
  ] as const;

  pixelValues.forEach(([name, value]) => {
    it(`${name} ends with px`, () => {
      expect(value).toMatch(/^\d+px$/);
    });
  });
});

describe("color constants", () => {
  const colors = [
    ["COLOR_BLACK", COLOR_BLACK],
    ["COLOR_SURFACE", COLOR_SURFACE],
    ["COLOR_SURFACE_SOFT", COLOR_SURFACE_SOFT],
    ["COLOR_BORDER", COLOR_BORDER],
    ["COLOR_RED", COLOR_RED],
    ["COLOR_WHITE", COLOR_WHITE],
    ["COLOR_MUTED", COLOR_MUTED],
  ] as const;

  colors.forEach(([name, value]) => {
    it(`${name} is valid hex color`, () => {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });

  it("COLOR_WHITE is #ffffff", () => {
    expect(COLOR_WHITE).toBe("#ffffff");
  });

  it("COLOR_RED is the brand red", () => {
    expect(COLOR_RED).toBe("#ef1111");
  });

  it("surface is darker than surface soft", () => {
    const toNum = (hex: string) => parseInt(hex.slice(1), 16);
    expect(toNum(COLOR_SURFACE)).toBeLessThan(toNum(COLOR_SURFACE_SOFT));
  });
});
