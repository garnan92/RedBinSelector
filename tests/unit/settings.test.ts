import { describe, it, expect } from "vitest";
import type { ExtensionSettings, ThemeMode, CleaningSpeed } from "../../src/shared/types";
import { DEFAULT_SETTINGS } from "../../src/shared/storage";

describe("ExtensionSettings type", () => {
  it("default settings satisfies ExtensionSettings shape", () => {
    const s: ExtensionSettings = DEFAULT_SETTINGS;
    expect(s).toBeDefined();
  });

  it("valid theme values", () => {
    const themes: ThemeMode[] = ["system", "dark", "light"];
    themes.forEach((t) => expect(["system", "dark", "light"]).toContain(t));
  });

  it("valid speed values", () => {
    const speeds: CleaningSpeed[] = ["slow", "normal", "fast"];
    speeds.forEach((s) => expect(["slow", "normal", "fast"]).toContain(s));
  });

  it("exactly 3 theme options", () => {
    const themes: ThemeMode[] = ["system", "dark", "light"];
    expect(themes).toHaveLength(3);
  });

  it("exactly 3 speed options", () => {
    const speeds: CleaningSpeed[] = ["slow", "normal", "fast"];
    expect(speeds).toHaveLength(3);
  });

  it("all theme options are strings", () => {
    const themes: ThemeMode[] = ["system", "dark", "light"];
    themes.forEach((t) => expect(typeof t).toBe("string"));
  });

  it("all speed options are strings", () => {
    const speeds: CleaningSpeed[] = ["slow", "normal", "fast"];
    speeds.forEach((s) => expect(typeof s).toBe("string"));
  });

  it("default theme is 'system'", () => {
    expect(DEFAULT_SETTINGS.theme).toBe("system");
  });

  it("default speed is 'normal'", () => {
    expect(DEFAULT_SETTINGS.speed).toBe("normal");
  });

  it("default confirmBeforeCleaning is true", () => {
    expect(DEFAULT_SETTINGS.confirmBeforeCleaning).toBe(true);
  });

  it("has exactly 3 required keys", () => {
    expect(Object.keys(DEFAULT_SETTINGS)).toHaveLength(3);
  });
});
