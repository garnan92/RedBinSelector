import { describe, it, expect } from "vitest";
import {
  normalizeText,
  isWatchLaterRemoveAction,
  looksLikeRemoveAction,
  WATCH_LATER_REMOVE_LABELS,
} from "../../src/shared/youtube-i18n";

describe("normalizeText", () => {
  it("lowercases and strips diacritics", () => {
    expect(normalizeText("Quitar de Ver después")).toBe("quitar de ver despues");
    expect(normalizeText("À regarder plus tard")).toBe("a regarder plus tard");
    expect(normalizeText("Später ansehen")).toBe("spater ansehen");
    expect(normalizeText("Guarda più tardi")).toBe("guarda piu tardi");
  });

  it("collapses multiple spaces", () => {
    expect(normalizeText("hello  world")).toBe("hello world");
  });

  it("trims whitespace", () => {
    expect(normalizeText("  trim  ")).toBe("trim");
  });

  it("handles empty string", () => {
    expect(normalizeText("")).toBe("");
  });

  it("leaves already-clean string unchanged", () => {
    expect(normalizeText("remove from watch later")).toBe("remove from watch later");
  });

  it("strips combining diacritics in Polish", () => {
    expect(normalizeText("usuń")).toBe("usun");
  });

  it("preserves Turkish dotless-i (not a combining diacritic)", () => {
    // U+0131 LATIN SMALL LETTER DOTLESS I is a base character, not a combining mark
    expect(normalizeText("kaldır")).toBe("kaldır");
  });
});

describe("WATCH_LATER_REMOVE_LABELS", () => {
  it("is non-empty array of strings", () => {
    expect(Array.isArray(WATCH_LATER_REMOVE_LABELS)).toBe(true);
    expect(WATCH_LATER_REMOVE_LABELS.length).toBeGreaterThan(0);
    WATCH_LATER_REMOVE_LABELS.forEach((l) => expect(typeof l).toBe("string"));
  });

  it("has no empty labels", () => {
    WATCH_LATER_REMOVE_LABELS.forEach((l) => expect(l.trim().length).toBeGreaterThan(0));
  });
});

describe("isWatchLaterRemoveAction", () => {
  describe("original spec languages", () => {
    const cases = [
      "Quitar de Ver después",
      "Remove from Watch Later",
      "Remover de Assistir mais tarde",
      "Supprimer de À regarder plus tard",
      "Aus Später ansehen entfernen",
      "Rimuovi da Guarda più tardi",
      "後で見るから削除",
      "나중에 볼 동영상에서 삭제",
      "从稍后观看中移除",
    ];
    cases.forEach((label) => {
      it(`detects: "${label}"`, () => {
        expect(isWatchLaterRemoveAction(label)).toBe(true);
      });
    });
  });

  describe("expanded languages (RU/NL/PL/TR/SV/NO/FI/CS/RO/UK/EL/ID/VI/TH/AR/HI)", () => {
    const cases: [string, string][] = [
      ["Russian (удалить)",   "Удалить из смотреть позже"],
      ["Russian (убрать)",    "Убрать из смотреть позже"],
      ["Dutch",               "Verwijderen uit later bekijken"],
      ["Polish",              "Usuń z listy do obejrzenia"],
      ["Turkish",             "Sonra izlenecekler listesinden kaldir"],
      ["Swedish",             "Ta bort fran titta senare"],
      ["Norwegian",           "Fjern fra se senere"],
      ["Finnish",             "Poista katso myohemmin -listasta"],
      ["Czech",               "Odebrat z hodnoty zobrazit pozdeji"],
      ["Romanian (eliminare)","Eliminare din urmarire ulterioara"],
      ["Romanian (elimina)",  "Elimina din urmarire ulterioara"],
      ["Ukrainian",           "Видалити зі списку переглянути пізніше"],
      ["Greek",               "Καταργηση απο τα θα τα δω αργοτερα"],
      ["Indonesian",          "Hapus dari tonton nanti"],
      ["Vietnamese",          "Xoa khoi xem sau"],
      ["Thai",                "นำออกจากรายการดูภายหลัง"],
      ["Arabic",              "إزالة من مشاهدة لاحقا"],
      ["Hindi",               "बाद में देखें से हटाएं"],
    ];
    cases.forEach(([lang, label]) => {
      it(`detects ${lang}: "${label}"`, () => {
        expect(isWatchLaterRemoveAction(label)).toBe(true);
      });
    });
  });

  describe("case-insensitive matching", () => {
    it("detects uppercase English", () => {
      expect(isWatchLaterRemoveAction("REMOVE FROM WATCH LATER")).toBe(true);
    });
    it("detects mixed-case Spanish", () => {
      expect(isWatchLaterRemoveAction("QUITAR DE VER DESPUÉS")).toBe(true);
    });
  });

  describe("label embedded in longer text", () => {
    it("detects label as substring", () => {
      expect(isWatchLaterRemoveAction("  Remove from Watch Later  ")).toBe(true);
    });
  });

  describe("false negatives — unrelated labels", () => {
    const unrelated = [
      "Share video",
      "Add to playlist",
      "Save to Watch Later",
      "Download",
      "Report",
      "Copy link",
    ];
    unrelated.forEach((label) => {
      it(`rejects: "${label}"`, () => {
        expect(isWatchLaterRemoveAction(label)).toBe(false);
      });
    });
  });
});

describe("looksLikeRemoveAction", () => {
  describe("original spec words", () => {
    const words = [
      "remove", "delete",
      "quitar", "eliminar",
      "remover",
      "supprimer",
      "entfernen",
      "rimuovi",
      "削除",
      "삭제",
      "移除",
    ];
    words.forEach((word) => {
      it(`detects: "${word}"`, () => {
        expect(looksLikeRemoveAction(word)).toBe(true);
      });
    });
  });

  describe("expanded language words", () => {
    const words: [string, string][] = [
      ["Russian удалить",   "удалить"],
      ["Russian убрать",    "убрать"],
      ["Dutch",             "verwijderen"],
      ["Polish",            "usuń"],
      ["Turkish",           "kaldır"],
      ["Swedish",           "ta bort"],
      ["Norwegian/Danish",  "fjern"],
      ["Finnish",           "poista"],
      ["Czech",             "odebrat"],
      ["Romanian elimina",  "elimina"],
      ["Romanian eliminare","eliminare"],
      ["Ukrainian",         "видалити"],
      ["Greek",             "κατάργηση"],
      ["Indonesian",        "hapus"],
      ["Vietnamese",        "xóa"],
      ["Thai",              "นำออก"],
      ["Arabic",            "إزالة"],
      ["Hindi",             "हटाएं"],
    ];
    words.forEach(([lang, word]) => {
      it(`detects ${lang}: "${word}"`, () => {
        expect(looksLikeRemoveAction(word)).toBe(true);
      });
    });
  });

  describe("case-insensitive matching", () => {
    it("detects REMOVE uppercase", () => {
      expect(looksLikeRemoveAction("REMOVE")).toBe(true);
    });
    it("detects Delete mixed-case", () => {
      expect(looksLikeRemoveAction("Delete")).toBe(true);
    });
  });

  describe("false negatives — unrelated text", () => {
    const unrelated = ["Add to playlist", "Share", "Download", "Save", "Copy link", "Report"];
    unrelated.forEach((label) => {
      it(`rejects: "${label}"`, () => {
        expect(looksLikeRemoveAction(label)).toBe(false);
      });
    });
  });
});
