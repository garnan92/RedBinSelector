export const WATCH_LATER_URL = "https://www.youtube.com/playlist?list=WL";

export const PAYPAL_DONATION_URL =
  "https://www.paypal.com/donate/?business=P727UGRZ8FXBC&no_recurring=0&currency_code=MXN";

// ── YouTube DOM selectors ────────────────────────────────────────────────────
export const VIDEO_RENDERER_SELECTOR = "ytd-playlist-video-renderer";
// Scoped to ytd-menu-renderer to avoid matching unrelated buttons in the renderer
export const YOUTUBE_MENU_BUTTON_SELECTOR =
  "ytd-menu-renderer yt-icon-button button, ytd-menu-renderer button[aria-label]";
// Click the whole item element — clicking inner text spans doesn't trigger YT's event handlers
export const YOUTUBE_MENU_ITEM_SELECTOR = "ytd-menu-service-item-renderer";
export const YOUTUBE_THUMBNAIL_SELECTOR = "#thumbnail, ytd-thumbnail";
export const PLAYLIST_HEADER_SELECTOR = "ytd-playlist-header-renderer";
export const PAGE_BUTTON_ID = "redbin-page-delete-all";
export const PAGE_SELECTOR_BUTTON_ID = "redbin-page-selector";

// ── Injected UI identifiers ──────────────────────────────────────────────────
export const CONFIRM_MODAL_ID = "redbin-confirm-modal";
export const CONFIRM_MODAL_CANCEL_ID = "redbin-confirm-cancel-btn";
export const CONFIRM_MODAL_OK_ID = "redbin-confirm-ok-btn";
export const CONFIRM_MODAL_DONATE_ID = "redbin-confirm-donate-btn";
export const CONFIRM_MODAL_Z_INDEX = 2147483647; // max z-index
export const CHECKBOX_CLASS = "redbin-checkbox";
export const CHECKBOX_SELECTOR = ".redbin-checkbox";
export const FLOATING_PANEL_ID = "redbin-floating-panel";
export const FLOATING_PANEL_COUNT_ID = "redbin-count";
export const FLOATING_PANEL_SELECT_ALL_ID = "redbin-select-all";
export const FLOATING_PANEL_CLEAR_ID = "redbin-clear";
export const FLOATING_PANEL_DELETE_ID = "redbin-delete-selected";
export const FLOATING_PANEL_PAUSE_ID = "redbin-selector-pause";
export const FLOATING_PANEL_EXIT_ID = "redbin-exit";

// ── Timing (ms) ─────────────────────────────────────────────────────────────
export const SPEED_DELAYS: Record<string, { click: number; menu: number; remove: number }> = {
  slow: { click: 800, menu: 1200, remove: 1000 },
  normal: { click: 400, menu: 700, remove: 600 },
  fast: { click: 150, menu: 300, remove: 250 },
};
export const MENU_CLOSE_DELAY_MS = 200;
export const SAVE_MESSAGE_DURATION_MS = 2000;

// ── Scroll ───────────────────────────────────────────────────────────────────
export const SCROLL_STEP_PX = 600;

// ── Limits ───────────────────────────────────────────────────────────────────
export const MAX_CONSECUTIVE_FAILURES = 5;

// ── Z-indexes ────────────────────────────────────────────────────────────────
export const CHECKBOX_Z_INDEX = 9999;
export const FLOATING_PANEL_Z_INDEX = 99999;

// ── Floating panel dimensions ────────────────────────────────────────────────
export const FLOATING_PANEL_TOP = "80px";
export const FLOATING_PANEL_RIGHT = "20px";
export const FLOATING_PANEL_WIDTH = "200px";
export const FLOATING_PANEL_BORDER_RADIUS = "12px";
export const FLOATING_PANEL_PADDING = "16px";

// ── Inline style colors (used in content script — Tailwind not available) ───
export const COLOR_BLACK = "#050505";
export const COLOR_SURFACE = "#111111";
export const COLOR_SURFACE_SOFT = "#181818";
export const COLOR_BORDER = "#2a2a2a";
export const COLOR_RED = "#ef1111";
export const COLOR_WHITE = "#ffffff";
export const COLOR_MUTED = "#a3a3a3";
