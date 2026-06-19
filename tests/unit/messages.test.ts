import { describe, it, expect } from "vitest";
import { RedBinMessageType, RedBinMessage } from "../../src/shared/messages";

describe("RedBinMessageType enum", () => {
  it("has all 10 values", () => {
    const values = Object.values(RedBinMessageType);
    expect(values).toHaveLength(10);
  });

  it("string values are REDBIN_ prefixed", () => {
    Object.values(RedBinMessageType).forEach((v) => {
      expect(v).toMatch(/^REDBIN_/);
    });
  });

  it("exact string values", () => {
    expect(RedBinMessageType.START_CLEAN_ALL).toBe("REDBIN_START_CLEAN_ALL");
    expect(RedBinMessageType.START_SELECTOR).toBe("REDBIN_START_SELECTOR");
    expect(RedBinMessageType.DELETE_SELECTED).toBe("REDBIN_DELETE_SELECTED");
    expect(RedBinMessageType.CANCEL).toBe("REDBIN_CANCEL");
    expect(RedBinMessageType.PAUSE).toBe("REDBIN_PAUSE");
    expect(RedBinMessageType.RESUME).toBe("REDBIN_RESUME");
    expect(RedBinMessageType.PROGRESS).toBe("REDBIN_PROGRESS");
    expect(RedBinMessageType.FINISHED).toBe("REDBIN_FINISHED");
    expect(RedBinMessageType.ERROR).toBe("REDBIN_ERROR");
    expect(RedBinMessageType.SELECTION_CHANGED).toBe("REDBIN_SELECTION_CHANGED");
  });

  it("no duplicate values", () => {
    const values = Object.values(RedBinMessageType);
    expect(new Set(values).size).toBe(values.length);
  });
});

describe("RedBinMessage type shapes", () => {
  it("START_CLEAN_ALL shape", () => {
    const msg: RedBinMessage = { type: RedBinMessageType.START_CLEAN_ALL };
    expect(msg.type).toBe(RedBinMessageType.START_CLEAN_ALL);
  });

  it("START_SELECTOR shape", () => {
    const msg: RedBinMessage = { type: RedBinMessageType.START_SELECTOR };
    expect(msg.type).toBe(RedBinMessageType.START_SELECTOR);
  });

  it("DELETE_SELECTED shape", () => {
    const msg: RedBinMessage = { type: RedBinMessageType.DELETE_SELECTED };
    expect(msg.type).toBe(RedBinMessageType.DELETE_SELECTED);
  });

  it("CANCEL shape", () => {
    const msg: RedBinMessage = { type: RedBinMessageType.CANCEL };
    expect(msg.type).toBe(RedBinMessageType.CANCEL);
  });

  it("PAUSE shape", () => {
    const msg: RedBinMessage = { type: RedBinMessageType.PAUSE };
    expect(msg.type).toBe(RedBinMessageType.PAUSE);
  });

  it("RESUME shape", () => {
    const msg: RedBinMessage = { type: RedBinMessageType.RESUME };
    expect(msg.type).toBe(RedBinMessageType.RESUME);
  });

  it("PROGRESS shape — required fields", () => {
    const msg: RedBinMessage = {
      type: RedBinMessageType.PROGRESS,
      removed: 3,
      currentStep: "Removing video 4…",
    };
    expect(msg.type).toBe(RedBinMessageType.PROGRESS);
    if (msg.type === RedBinMessageType.PROGRESS) {
      expect(msg.removed).toBe(3);
      expect(msg.currentStep).toBe("Removing video 4…");
      expect(msg.total).toBeUndefined();
      expect(msg.percentage).toBeUndefined();
    }
  });

  it("PROGRESS shape — optional fields", () => {
    const msg: RedBinMessage = {
      type: RedBinMessageType.PROGRESS,
      removed: 5,
      total: 20,
      percentage: 25,
      currentStep: "Removing…",
    };
    if (msg.type === RedBinMessageType.PROGRESS) {
      expect(msg.total).toBe(20);
      expect(msg.percentage).toBe(25);
    }
  });

  it("FINISHED shape", () => {
    const msg: RedBinMessage = {
      type: RedBinMessageType.FINISHED,
      removed: 10,
      failed: 2,
    };
    if (msg.type === RedBinMessageType.FINISHED) {
      expect(msg.removed).toBe(10);
      expect(msg.failed).toBe(2);
    }
  });

  it("ERROR shape", () => {
    const msg: RedBinMessage = {
      type: RedBinMessageType.ERROR,
      error: "Something went wrong",
    };
    if (msg.type === RedBinMessageType.ERROR) {
      expect(msg.error).toBe("Something went wrong");
    }
  });

  it("SELECTION_CHANGED shape", () => {
    const msg: RedBinMessage = {
      type: RedBinMessageType.SELECTION_CHANGED,
      selected: 7,
    };
    if (msg.type === RedBinMessageType.SELECTION_CHANGED) {
      expect(msg.selected).toBe(7);
    }
  });
});
