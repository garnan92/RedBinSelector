import { describe, it, expect, vi, beforeEach } from "vitest";
import { DEFAULT_SETTINGS } from "../../src/shared/storage";

describe("DEFAULT_SETTINGS", () => {
  it("has correct theme default", () => {
    expect(DEFAULT_SETTINGS.theme).toBe("system");
  });

  it("has correct speed default", () => {
    expect(DEFAULT_SETTINGS.speed).toBe("normal");
  });

  it("has confirmBeforeCleaning enabled by default", () => {
    expect(DEFAULT_SETTINGS.confirmBeforeCleaning).toBe(true);
  });

  it("has all required keys", () => {
    expect(DEFAULT_SETTINGS).toHaveProperty("theme");
    expect(DEFAULT_SETTINGS).toHaveProperty("speed");
    expect(DEFAULT_SETTINGS).toHaveProperty("confirmBeforeCleaning");
  });

  it("has no extra unexpected keys", () => {
    const keys = Object.keys(DEFAULT_SETTINGS).sort();
    expect(keys).toEqual(["confirmBeforeCleaning", "speed", "theme"]);
  });
});

describe("getSettings / saveSettings", () => {
  let store: Record<string, unknown> = {};

  beforeEach(() => {
    store = {};
    vi.stubGlobal("chrome", {
      storage: {
        sync: {
          get: vi.fn((defaults: Record<string, unknown>, cb: (items: Record<string, unknown>) => void) => {
            cb({ ...defaults, ...store });
          }),
          set: vi.fn((items: Record<string, unknown>, cb: () => void) => {
            Object.assign(store, items);
            cb();
          }),
        },
      },
    });
    vi.resetModules();
  });

  it("returns defaults when storage is empty", async () => {
    const { getSettings } = await import("../../src/shared/storage");
    const settings = await getSettings();
    expect(settings.theme).toBe("system");
    expect(settings.speed).toBe("normal");
    expect(settings.confirmBeforeCleaning).toBe(true);
  });

  it("saves and retrieves partial settings", async () => {
    const { getSettings, saveSettings } = await import("../../src/shared/storage");
    await saveSettings({ speed: "fast", theme: "dark" });
    const settings = await getSettings();
    expect(settings.speed).toBe("fast");
    expect(settings.theme).toBe("dark");
  });

  it("non-saved keys keep defaults after partial save", async () => {
    const { getSettings, saveSettings } = await import("../../src/shared/storage");
    await saveSettings({ speed: "slow" });
    const settings = await getSettings();
    expect(settings.theme).toBe("system");
    expect(settings.confirmBeforeCleaning).toBe(true);
  });

  it("saves confirmBeforeCleaning = false", async () => {
    const { getSettings, saveSettings } = await import("../../src/shared/storage");
    await saveSettings({ confirmBeforeCleaning: false });
    const settings = await getSettings();
    expect(settings.confirmBeforeCleaning).toBe(false);
  });

  it("saves full settings object", async () => {
    const { getSettings, saveSettings } = await import("../../src/shared/storage");
    const full = {
      theme: "light" as const,
      speed: "fast" as const,
      confirmBeforeCleaning: false,
    };
    await saveSettings(full);
    const settings = await getSettings();
    expect(settings).toMatchObject(full);
  });

  it("saveSettings with empty object keeps all defaults", async () => {
    const { getSettings, saveSettings } = await import("../../src/shared/storage");
    await saveSettings({});
    const settings = await getSettings();
    expect(settings.theme).toBe("system");
    expect(settings.speed).toBe("normal");
    expect(settings.confirmBeforeCleaning).toBe(true);
  });
});
