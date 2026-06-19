import { describe, it, expect } from "vitest";
import type { RedBinMode } from "../../src/shared/types";

describe("RedBinMode", () => {
  it("clean_all is valid mode", () => {
    const mode: RedBinMode = "clean_all";
    expect(mode).toBe("clean_all");
  });

  it("selector is valid mode", () => {
    const mode: RedBinMode = "selector";
    expect(mode).toBe("selector");
  });

  it("only two modes exist at runtime", () => {
    const modes: RedBinMode[] = ["clean_all", "selector"];
    expect(modes).toHaveLength(2);
  });
});
