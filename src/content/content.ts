import { RedBinMessage, RedBinMessageType } from "../shared/messages";
import {
  PAYPAL_DONATION_URL,
  VIDEO_RENDERER_SELECTOR,
  SPEED_DELAYS,
  MAX_CONSECUTIVE_FAILURES,
  MENU_CLOSE_DELAY_MS,
  SCROLL_STEP_PX,
  YOUTUBE_MENU_BUTTON_SELECTOR,
  YOUTUBE_MENU_ITEM_SELECTOR,
  YOUTUBE_THUMBNAIL_SELECTOR,
  PLAYLIST_HEADER_SELECTOR,
  PAGE_BUTTON_ID,
  PAGE_SELECTOR_BUTTON_ID,
  CONFIRM_MODAL_ID,
  CONFIRM_MODAL_CANCEL_ID,
  CONFIRM_MODAL_OK_ID,
  CONFIRM_MODAL_DONATE_ID,
  CONFIRM_MODAL_Z_INDEX,
  CHECKBOX_CLASS,
  CHECKBOX_SELECTOR,
  CHECKBOX_Z_INDEX,
  FLOATING_PANEL_ID,
  FLOATING_PANEL_COUNT_ID,
  FLOATING_PANEL_SELECT_ALL_ID,
  FLOATING_PANEL_CLEAR_ID,
  FLOATING_PANEL_DELETE_ID,
  FLOATING_PANEL_PAUSE_ID,
  FLOATING_PANEL_EXIT_ID,
  FLOATING_PANEL_Z_INDEX,
  FLOATING_PANEL_TOP,
  FLOATING_PANEL_RIGHT,
  FLOATING_PANEL_WIDTH,
  FLOATING_PANEL_BORDER_RADIUS,
  FLOATING_PANEL_PADDING,
  COLOR_SURFACE,
  COLOR_SURFACE_SOFT,
  COLOR_BORDER,
  COLOR_RED,
  COLOR_WHITE,
  COLOR_MUTED,
} from "../shared/constants";
import { isWatchLaterRemoveAction, looksLikeRemoveAction } from "../shared/youtube-i18n";
import { getSettings } from "../shared/storage";

let isCancelled = false;
let isPaused = false;
let isRunning = false;
let selectorMode = false;
const selectedVideos = new Set<Element>();
let floatingPanel: HTMLElement | null = null;

function sendProgress(removed: number, currentStep: string, total?: number) {
  const msg: RedBinMessage = {
    type: RedBinMessageType.PROGRESS,
    removed,
    currentStep,
    total,
    percentage: total ? Math.round((removed / total) * 100) : undefined,
  };
  chrome.runtime.sendMessage(msg).catch(() => {});
}

function sendFinished(removed: number, failed: number) {
  const msg: RedBinMessage = { type: RedBinMessageType.FINISHED, removed, failed };
  chrome.runtime.sendMessage(msg).catch(() => {});
}

function sendError(error: string) {
  const msg: RedBinMessage = { type: RedBinMessageType.ERROR, error };
  chrome.runtime.sendMessage(msg).catch(() => {});
}

function sendSelectionChanged(selected: number) {
  const msg: RedBinMessage = { type: RedBinMessageType.SELECTION_CHANGED, selected };
  chrome.runtime.sendMessage(msg).catch(() => {});
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function findAndClickRemoveButton(
  renderer: Element,
  delays: typeof SPEED_DELAYS.normal
): Promise<boolean> {
  const menuBtn = renderer.querySelector<HTMLElement>(YOUTUBE_MENU_BUTTON_SELECTOR);
  if (!menuBtn) return false;

  menuBtn.click();
  await sleep(delays.menu);

  // Menu items render as a floating overlay appended to body
  const menuItems = document.querySelectorAll<HTMLElement>(YOUTUBE_MENU_ITEM_SELECTOR);

  for (const item of menuItems) {
    // Read text from the formatted string child, fall back to full textContent
    const label =
      (item.querySelector("yt-formatted-string")?.textContent ?? item.textContent)?.trim() ?? "";
    if (isWatchLaterRemoveAction(label) || looksLikeRemoveAction(label)) {
      item.click();
      await sleep(delays.remove);
      return true;
    }
  }

  document.body.click();
  await sleep(MENU_CLOSE_DELAY_MS);
  return false;
}

function getPlaylistTotal(): number | undefined {
  const header = document.querySelector(PLAYLIST_HEADER_SELECTOR);
  if (!header) return undefined;
  for (const el of header.querySelectorAll("yt-formatted-string, span")) {
    const text = (el.textContent ?? "").trim().toLowerCase();
    // matches "429 videos", "429 vídeos", "429 vidéos", etc.
    const m = text.match(/^(\d[\d,\s.]*)\s+v[ií]d/);
    if (m) {
      const n = parseInt(m[1].replace(/[\s,.]/g, ""), 10);
      if (n > 0 && n < 500_000) return n;
    }
  }
  return undefined;
}

function createPageConfirmModal(onConfirm: () => void): void {
  document.getElementById(CONFIRM_MODAL_ID)?.remove();

  const overlay = document.createElement("div");
  overlay.id = CONFIRM_MODAL_ID;
  overlay.style.cssText = [
    "position:fixed",
    "inset:0",
    "background:rgba(0,0,0,0.88)",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    `z-index:${CONFIRM_MODAL_Z_INDEX}`,
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
  ].join(";") + ";";

  const box = document.createElement("div");
  box.style.cssText = [
    `background:${COLOR_SURFACE}`,
    `border:1px solid ${COLOR_BORDER}`,
    "border-radius:16px",
    "padding:24px",
    "max-width:360px",
    "width:calc(100% - 32px)",
    "box-shadow:0 8px 40px rgba(0,0,0,0.8)",
  ].join(";") + ";";

  box.innerHTML = `
    <h2 style="font-size:16px;font-weight:700;color:${COLOR_WHITE};margin:0 0 8px 0;">
      Delete all videos from Watch Later?
    </h2>
    <p style="font-size:13px;color:${COLOR_MUTED};margin:0 0 20px 0;line-height:1.5;">
      This will remove every video from your Watch Later playlist.
      You can cancel while it runs.
    </p>
    <div style="display:flex;gap:10px;margin-bottom:20px;">
      <button id="${CONFIRM_MODAL_CANCEL_ID}" style="flex:1;padding:10px 16px;background:${COLOR_SURFACE_SOFT};color:${COLOR_WHITE};border:1px solid ${COLOR_BORDER};border-radius:10px;font-size:13px;cursor:pointer;font-family:inherit;">
        Cancel
      </button>
      <button id="${CONFIRM_MODAL_OK_ID}" style="flex:1;padding:10px 16px;background:${COLOR_RED};color:${COLOR_WHITE};border:none;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;">
        Delete Everything
      </button>
    </div>
    <div style="border-top:1px solid ${COLOR_BORDER};padding-top:16px;">
      <p style="font-size:12px;color:${COLOR_MUTED};text-align:center;margin:0 0 10px 0;line-height:1.5;">
        ❤️ Enjoying RedBin Selector? This extension is free.<br/>Donations help support development.
      </p>
      <button id="${CONFIRM_MODAL_DONATE_ID}" style="width:100%;padding:9px 16px;background:${COLOR_SURFACE_SOFT};color:${COLOR_MUTED};border:1px solid ${COLOR_BORDER};border-radius:10px;font-size:12px;cursor:pointer;font-family:inherit;">
        Donate with PayPal
      </button>
    </div>
  `;

  overlay.appendChild(box);
  document.body.appendChild(overlay);

  const close = () => overlay.remove();

  // Click outside box to cancel
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.getElementById(CONFIRM_MODAL_CANCEL_ID)?.addEventListener("click", close);
  document.getElementById(CONFIRM_MODAL_OK_ID)?.addEventListener("click", () => {
    close();
    onConfirm();
  });
  document.getElementById(CONFIRM_MODAL_DONATE_ID)?.addEventListener("click", () => {
    window.open(PAYPAL_DONATION_URL, "_blank", "noopener");
  });
}

async function cleanAll() {
  if (isRunning) return;
  isRunning = true;
  isCancelled = false;
  updatePageDeleteButton(); // → "Pause"

  const settings = await getSettings();
  const delays = SPEED_DELAYS[settings.speed];
  const total = getPlaylistTotal();
  let removed = 0;
  let consecutiveFailures = 0;

  try {
    while (!isCancelled) {
      // Pause support: spin-wait until resumed or cancelled
      while (isPaused && !isCancelled) {
        await sleep(200);
      }
      if (isCancelled) break;

      const videos = document.querySelectorAll(VIDEO_RENDERER_SELECTOR);
      if (videos.length === 0) {
        window.scrollBy(0, SCROLL_STEP_PX);
        await sleep(delays.menu);
        const afterScroll = document.querySelectorAll(VIDEO_RENDERER_SELECTOR);
        if (afterScroll.length === 0) break;
        continue;
      }

      const target = videos[0];
      const stepLabel = total
        ? `Removing video ${removed + 1} of ${total}…`
        : `Removing video ${removed + 1}…`;
      sendProgress(removed, stepLabel, total);

      const success = await findAndClickRemoveButton(target, delays);
      if (success) {
        removed++;
        consecutiveFailures = 0;
      } else {
        consecutiveFailures++;
        if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
          window.scrollBy(0, SCROLL_STEP_PX);
          await sleep(delays.menu);
          consecutiveFailures = 0;
        }
      }

      await sleep(delays.click);
    }
  } catch (e) {
    sendError(e instanceof Error ? e.message : "Unknown error");
  } finally {
    isRunning = false;
    isPaused = false;
    updatePageDeleteButton(); // → "Delete All"
    sendFinished(removed, 0);
  }
}

function injectCheckboxes() {
  const videos = document.querySelectorAll(VIDEO_RENDERER_SELECTOR);
  videos.forEach((renderer) => {
    if (renderer.querySelector(CHECKBOX_SELECTOR)) return;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = CHECKBOX_CLASS;
    cb.style.cssText = [
      "position:absolute",
      "top:8px",
      "left:8px",
      "width:20px",
      "height:20px",
      "cursor:pointer",
      `z-index:${CHECKBOX_Z_INDEX}`,
      `accent-color:${COLOR_RED}`,
    ].join(";") + ";";

    const wrapper = renderer.querySelector<HTMLElement>(YOUTUBE_THUMBNAIL_SELECTOR);
    if (wrapper) {
      wrapper.style.position = "relative";
      wrapper.prepend(cb);
    } else {
      (renderer as HTMLElement).style.position = "relative";
      renderer.prepend(cb);
    }

    // Stop click/pointer events from bubbling to YouTube's thumbnail anchor.
    // Must NOT call preventDefault() here — that would break checkbox toggling.
    const stopBubble = (e: Event) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
    };
    cb.addEventListener("click", stopBubble);
    cb.addEventListener("mousedown", stopBubble);
    cb.addEventListener("pointerdown", stopBubble);
    cb.addEventListener("touchstart", stopBubble, { passive: true });

    cb.addEventListener("change", () => {
      if (cb.checked) {
        selectedVideos.add(renderer);
      } else {
        selectedVideos.delete(renderer);
      }
      updateFloatingPanel();
      sendSelectionChanged(selectedVideos.size);
    });
  });
}

function updateFloatingPanel() {
  const countEl = floatingPanel?.querySelector<HTMLElement>(`#${FLOATING_PANEL_COUNT_ID}`);
  if (countEl) {
    countEl.textContent = `${selectedVideos.size} selected`;
  }
}

function buildButtonStyle(bg: string, color: string, border: string) {
  return [
    "display:block",
    "width:100%",
    "padding:8px",
    "margin-bottom:6px",
    `background:${bg}`,
    `color:${color}`,
    `border:${border}`,
    "border-radius:6px",
    "cursor:pointer",
    "font-size:13px",
  ].join(";") + ";";
}

function createFloatingPanel() {
  if (floatingPanel) return;

  floatingPanel = document.createElement("div");
  floatingPanel.id = FLOATING_PANEL_ID;
  floatingPanel.innerHTML = `
    <div style="font-weight:700;font-size:14px;margin-bottom:8px;color:${COLOR_WHITE};">RedBin Selector</div>
    <div id="${FLOATING_PANEL_COUNT_ID}" style="font-size:13px;color:${COLOR_MUTED};margin-bottom:12px;">0 selected</div>
    <button id="${FLOATING_PANEL_SELECT_ALL_ID}" style="${buildButtonStyle(COLOR_SURFACE_SOFT, COLOR_WHITE, `1px solid ${COLOR_BORDER}`)}">Select All Visible</button>
    <button id="${FLOATING_PANEL_CLEAR_ID}" style="${buildButtonStyle(COLOR_SURFACE_SOFT, COLOR_WHITE, `1px solid ${COLOR_BORDER}`)}">Clear Selection</button>
    <button id="${FLOATING_PANEL_DELETE_ID}" style="${buildButtonStyle(COLOR_RED, COLOR_WHITE, "none")}font-weight:600;">Delete Selected</button>
    <button id="${FLOATING_PANEL_PAUSE_ID}" style="${buildButtonStyle(COLOR_SURFACE_SOFT, COLOR_MUTED, `1px solid ${COLOR_BORDER}`)}">Pause</button>
    <button id="${FLOATING_PANEL_EXIT_ID}" style="${buildButtonStyle(COLOR_SURFACE, COLOR_MUTED, `1px solid ${COLOR_BORDER}`).replace("margin-bottom:6px;", "")}">Exit Selector</button>
  `;
  floatingPanel.style.cssText = [
    "position:fixed",
    `top:${FLOATING_PANEL_TOP}`,
    `right:${FLOATING_PANEL_RIGHT}`,
    `width:${FLOATING_PANEL_WIDTH}`,
    `background:${COLOR_SURFACE}`,
    `border:1px solid ${COLOR_BORDER}`,
    `border-radius:${FLOATING_PANEL_BORDER_RADIUS}`,
    `padding:${FLOATING_PANEL_PADDING}`,
    `z-index:${FLOATING_PANEL_Z_INDEX}`,
    "box-shadow:0 4px 24px rgba(0,0,0,0.7)",
    "font-family:sans-serif",
  ].join(";") + ";";

  document.body.appendChild(floatingPanel);

  document.getElementById(FLOATING_PANEL_SELECT_ALL_ID)?.addEventListener("click", () => {
    document.querySelectorAll<HTMLInputElement>(CHECKBOX_SELECTOR).forEach((cb) => {
      cb.checked = true;
      const renderer = cb.closest(VIDEO_RENDERER_SELECTOR);
      if (renderer) selectedVideos.add(renderer);
    });
    updateFloatingPanel();
    sendSelectionChanged(selectedVideos.size);
  });

  document.getElementById(FLOATING_PANEL_CLEAR_ID)?.addEventListener("click", () => {
    document.querySelectorAll<HTMLInputElement>(CHECKBOX_SELECTOR).forEach((cb) => {
      cb.checked = false;
    });
    selectedVideos.clear();
    updateFloatingPanel();
    sendSelectionChanged(0);
  });

  document.getElementById(FLOATING_PANEL_DELETE_ID)?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: RedBinMessageType.DELETE_SELECTED } as RedBinMessage).catch(() => {});
    deleteSelected();
  });

  document.getElementById(FLOATING_PANEL_PAUSE_ID)?.addEventListener("click", () => {
    if (!isPaused) {
      isPaused = true;
      updatePageDeleteButton();
      updateFloatingPanelPauseButton();
    } else {
      isPaused = false;
      updatePageDeleteButton();
      updateFloatingPanelPauseButton();
    }
  });

  document.getElementById(FLOATING_PANEL_EXIT_ID)?.addEventListener("click", () => {
    exitSelectorMode();
  });
}

function startSelectorMode() {
  selectorMode = true;
  injectCheckboxes();
  createFloatingPanel();

  const observer = new MutationObserver(() => {
    if (selectorMode) injectCheckboxes();
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function exitSelectorMode() {
  selectorMode = false;
  document.querySelectorAll(CHECKBOX_SELECTOR).forEach((cb) => cb.remove());
  selectedVideos.clear();
  floatingPanel?.remove();
  floatingPanel = null;
}

async function deleteSelected() {
  if (isRunning) return;
  // Count checked checkboxes from the live DOM — selectedVideos may hold stale refs
  // because YouTube virtual-scroll detaches and recreates renderer elements.
  const totalToDelete = document.querySelectorAll<HTMLInputElement>(`${CHECKBOX_SELECTOR}:checked`).length;
  if (totalToDelete === 0) return;

  isRunning = true;
  isCancelled = false;
  updatePageDeleteButton(); // → "Pause"

  const settings = await getSettings();
  const delays = SPEED_DELAYS[settings.speed];
  let removed = 0;
  let failed = 0;
  let noMatchStreak = 0;

  // Scroll to top so items above the viewport are rendered first
  window.scrollTo(0, 0);
  await sleep(600);

  try {
    while (!isCancelled) {
      // Pause support
      while (isPaused && !isCancelled) {
        await sleep(200);
      }
      if (isCancelled) break;

      // Always query the live DOM — handles virtual scroll transparently
      const checkedCb = document.querySelector<HTMLInputElement>(`${CHECKBOX_SELECTOR}:checked`);

      if (!checkedCb) {
        noMatchStreak++;
        if (noMatchStreak > 5) break;
        window.scrollBy(0, SCROLL_STEP_PX);
        await sleep(delays.menu);
        continue;
      }

      noMatchStreak = 0;
      const renderer = checkedCb.closest<Element>(VIDEO_RENDERER_SELECTOR);
      if (!renderer) {
        checkedCb.remove(); // orphaned checkbox — clean up
        continue;
      }

      sendProgress(removed, `Removing selected video ${removed + 1} of ${totalToDelete}…`, totalToDelete);

      const success = await findAndClickRemoveButton(renderer, delays);
      if (success) {
        removed++;
      } else {
        // Uncheck so we don't loop on a stuck video
        checkedCb.checked = false;
        failed++;
      }

      await sleep(delays.click);
    }
  } finally {
    isRunning = false;
    isPaused = false;
    selectedVideos.clear();
    updateFloatingPanel();
    updatePageDeleteButton();
    exitSelectorMode();
    sendFinished(removed, failed);
  }
}

// ── Page-level "Delete All" button injected into the WL header ────────────────

function updateFloatingPanelPauseButton() {
  const btn = document.getElementById(FLOATING_PANEL_PAUSE_ID) as HTMLButtonElement | null;
  if (!btn) return;
  if (!isPaused) {
    btn.textContent = "Pause";
    btn.style.color = COLOR_MUTED;
  } else {
    btn.textContent = "Resume";
    btn.style.color = COLOR_WHITE;
  }
}

function updatePageDeleteButton() {
  const btn = document.getElementById(PAGE_BUTTON_ID) as HTMLButtonElement | null;
  if (!btn) return;
  if (!isRunning) {
    btn.textContent = "Delete All";
    btn.style.background = COLOR_RED;
    btn.style.border = "none";
    btn.style.color = COLOR_WHITE;
  } else if (!isPaused) {
    btn.textContent = "Pause";
    btn.style.background = COLOR_SURFACE_SOFT;
    btn.style.border = `1px solid ${COLOR_BORDER}`;
    btn.style.color = COLOR_MUTED;
  } else {
    btn.textContent = "Resume";
    btn.style.background = COLOR_RED;
    btn.style.border = "none";
    btn.style.color = COLOR_WHITE;
  }
}

function injectPageButton() {
  if (!location.href.includes("list=WL")) return;
  if (document.getElementById(PAGE_BUTTON_ID)) return;

  // Try the three most common header action containers across YT layouts
  const container =
    document.querySelector(`${PLAYLIST_HEADER_SELECTOR} #action-row`) ??
    document.querySelector(`${PLAYLIST_HEADER_SELECTOR} ytd-menu-renderer`) ??
    document.querySelector(`${PLAYLIST_HEADER_SELECTOR} #buttons`);
  if (!container) return;

  const baseStyle = [
    "border-radius:20px",
    "padding:8px 16px",
    "font-size:13px",
    "font-weight:600",
    "cursor:pointer",
    "margin-left:8px",
    "white-space:nowrap",
    "font-family:inherit",
  ].join(";");

  const deleteBtn = document.createElement("button");
  deleteBtn.id = PAGE_BUTTON_ID;
  deleteBtn.textContent = "Delete All";
  deleteBtn.style.cssText = `${baseStyle};background:${COLOR_RED};color:${COLOR_WHITE};border:none;`;
  deleteBtn.addEventListener("click", () => {
    if (!isRunning) {
      createPageConfirmModal(cleanAll);
    } else if (!isPaused) {
      isPaused = true;
      updatePageDeleteButton();
    } else {
      isPaused = false;
      updatePageDeleteButton();
    }
  });

  const selectorBtn = document.createElement("button");
  selectorBtn.id = PAGE_SELECTOR_BUTTON_ID;
  selectorBtn.textContent = "Selector Mode";
  selectorBtn.style.cssText = `${baseStyle};background:${COLOR_SURFACE};color:${COLOR_WHITE};border:1px solid ${COLOR_BORDER};`;
  selectorBtn.addEventListener("click", () => {
    startSelectorMode();
  });

  container.appendChild(deleteBtn);
  container.appendChild(selectorBtn);
}

// Retry injection — YT is a SPA, header renders asynchronously
function schedulePageButtonInjection() {
  let attempts = 0;
  const interval = setInterval(() => {
    injectPageButton();
    attempts++;
    if (document.getElementById(PAGE_BUTTON_ID) || attempts > 20) {
      clearInterval(interval);
    }
  }, 500);
}

// Re-inject on SPA navigation (yt-navigate-finish fires on every page change)
document.addEventListener("yt-navigate-finish", () => {
  document.getElementById(PAGE_BUTTON_ID)?.remove();
  document.getElementById(PAGE_SELECTOR_BUTTON_ID)?.remove();
  schedulePageButtonInjection();
});

schedulePageButtonInjection();

// ── Message handlers ──────────────────────────────────────────────────────────

const messageHandlers: Partial<Record<RedBinMessageType, () => void>> = {
  [RedBinMessageType.START_CLEAN_ALL]: cleanAll,
  [RedBinMessageType.START_SELECTOR]: startSelectorMode,
  [RedBinMessageType.DELETE_SELECTED]: deleteSelected,
  [RedBinMessageType.CANCEL]: () => { isCancelled = true; isPaused = false; },
  [RedBinMessageType.PAUSE]: () => { isPaused = true; updatePageDeleteButton(); updateFloatingPanelPauseButton(); },
  [RedBinMessageType.RESUME]: () => { isPaused = false; updatePageDeleteButton(); updateFloatingPanelPauseButton(); },
};

chrome.runtime.onMessage.addListener((message: RedBinMessage) => {
  messageHandlers[message.type]?.();
});
