export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const WATCH_LATER_REMOVE_LABELS = [
  // Spanish
  "quitar de ver después",
  "quitar de ver mas tarde",
  // English
  "remove from watch later",
  "remove from",
  // Portuguese (BR / PT)
  "remover de assistir mais tarde",
  "remover de ver mais tarde",
  // French
  "supprimer de à regarder plus tard",
  "supprimer de a regarder plus tard",
  "retirer de à regarder plus tard",
  // German
  "aus später ansehen entfernen",
  "aus spater ansehen entfernen",
  // Italian
  "rimuovi da guarda più tardi",
  "rimuovi da guarda piu tardi",
  // Japanese
  "削除",
  "後で見るから削除",
  // Korean
  "나중에 볼 동영상에서 삭제",
  // Chinese Simplified / Traditional
  "从稍后观看中移除",
  "從稍後觀看中移除",
  // Russian
  "удалить из смотреть позже",
  "убрать из смотреть позже",
  // Dutch
  "verwijderen uit later bekijken",
  // Polish
  "usuń z listy do obejrzenia",
  // Turkish
  "sonra izlenecekler listesinden kaldir",
  // Swedish
  "ta bort fran titta senare",
  // Norwegian
  "fjern fra se senere",
  // Danish
  "fjern fra se senere",
  // Finnish
  "poista katso myohemmin -listasta",
  // Czech
  "odebrat z hodnoty zobrazit pozdeji",
  // Romanian
  "eliminare din urmarire ulterioara",
  "elimina din urmarire ulterioara",
  // Ukrainian
  "видалити зі списку переглянути пізніше",
  // Greek
  "καταργηση απο τα θα τα δω αργοτερα",
  // Indonesian
  "hapus dari tonton nanti",
  // Vietnamese
  "xoa khoi xem sau",
  // Thai
  "นำออกจากรายการดูภายหลัง",
  // Arabic
  "إزالة من مشاهدة لاحقا",
  // Hindi
  "बाद में देखें से हटाएं",
];

export function isWatchLaterRemoveAction(label: string): boolean {
  const normalizedLabel = normalizeText(label);
  return WATCH_LATER_REMOVE_LABELS.map(normalizeText).some((removeLabel) =>
    normalizedLabel.includes(removeLabel)
  );
}

export function looksLikeRemoveAction(label: string): boolean {
  const normalizedLabel = normalizeText(label);
  const removeWords = [
    "remove", "delete",
    "quitar", "eliminar",           // ES
    "remover",                       // PT
    "supprimer", "retirer",          // FR
    "entfernen",                     // DE
    "rimuovi",                       // IT
    "削除",                           // JA
    "삭제",                           // KO
    "移除",                           // ZH
    "удалить", "убрать",             // RU
    "verwijderen",                   // NL
    "usuń",                          // PL
    "kaldır",                        // TR
    "ta bort",                       // SV
    "fjern",                         // NO / DA
    "poista",                        // FI
    "odebrat",                       // CS
    "elimina", "eliminare",          // RO
    "видалити",                      // UK
    "κατάργηση",                     // EL
    "hapus",                         // ID
    "xóa",                           // VI
    "นำออก",                         // TH
    "إزالة",                         // AR
    "हटाएं",                         // HI
  ];
  return removeWords.some((word) => normalizedLabel.includes(normalizeText(word)));
}
