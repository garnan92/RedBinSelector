import "./popup.css";
import { RedBinMessage, RedBinMessageType } from "../shared/messages";
import { isWatchLaterUrl, isYouTubeUrl } from "../shared/youtube-detector";
import { WATCH_LATER_URL, PAYPAL_DONATION_URL } from "../shared/constants";
import { getSettings } from "../shared/storage";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const statusText = $<HTMLDivElement>("status-text");
const btnOpenWL = $<HTMLButtonElement>("btn-open-wl");
const wlActions = $<HTMLDivElement>("wl-actions");
const btnDeleteAll = $<HTMLButtonElement>("btn-delete-all");
const btnSelectorMode = $<HTMLButtonElement>("btn-selector-mode");
const progressCard = $<HTMLDivElement>("progress-card");
const progressBar = $<HTMLDivElement>("progress-bar");
const progressPercent = $<HTMLSpanElement>("progress-percent");
const progressStep = $<HTMLDivElement>("progress-step");
const btnPause = $<HTMLButtonElement>("btn-pause");
const btnCancel = $<HTMLButtonElement>("btn-cancel");
const btnDonate = $<HTMLButtonElement>("btn-donate");
const modalOverlay = $<HTMLDivElement>("modal-overlay");
const modalCancel = $<HTMLButtonElement>("modal-cancel");
const modalConfirm = $<HTMLButtonElement>("modal-confirm");
const modalDonate = $<HTMLButtonElement>("modal-donate");

let isRunning = false;
let isPausedLocally = false;

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url ?? "";

  if (isWatchLaterUrl(url)) {
    statusText.textContent = "Watch Later detected. Ready to clean.";
    btnOpenWL.classList.add("hidden");
    wlActions.classList.remove("hidden");
    wlActions.classList.add("flex");
  } else if (isYouTubeUrl(url)) {
    statusText.textContent = "Navigate to Watch Later or click below.";
  } else {
    statusText.textContent = "Open YouTube Watch Later to get started.";
  }
}

function showProgress(show: boolean) {
  if (show) {
    progressCard.classList.remove("hidden");
    isRunning = true;
  } else {
    progressCard.classList.add("hidden");
    isRunning = false;
    isPausedLocally = false;
    btnPause.textContent = "Pause";
  }
}

function updateProgress(removed: number, total: number | undefined, percentage: number | undefined, step: string) {
  if (total !== undefined || percentage !== undefined) {
    const pct = percentage ?? Math.round((removed / total!) * 100);
    progressBar.style.width = `${pct}%`;
    progressPercent.textContent = `${pct}%`;
    progressBar.classList.remove("animate-pulse");
  } else {
    // Total unknown — pulse bar, show raw removed count
    progressBar.style.width = "100%";
    progressPercent.textContent = `${removed} removed`;
    progressBar.classList.add("animate-pulse");
  }
  progressStep.textContent = step;
}

async function sendToContent(message: RedBinMessage) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, message).catch(() => {
      // Content script not injected yet — user not on Watch Later
    });
  }
}

async function startCleanAll() {
  showProgress(true);
  updateProgress(0, undefined, undefined, "Starting…");
  await sendToContent({ type: RedBinMessageType.START_CLEAN_ALL });
}

btnOpenWL.addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.url && isYouTubeUrl(tab.url)) {
    chrome.tabs.update(tab.id!, { url: WATCH_LATER_URL });
  } else {
    chrome.tabs.create({ url: WATCH_LATER_URL });
  }
});

btnDeleteAll.addEventListener("click", async () => {
  const settings = await getSettings();
  if (settings.confirmBeforeCleaning) {
    modalOverlay.classList.remove("hidden");
    modalOverlay.classList.add("flex");
  } else {
    startCleanAll();
  }
});

btnSelectorMode.addEventListener("click", async () => {
  await sendToContent({ type: RedBinMessageType.START_SELECTOR });
  window.close();
});

btnPause.addEventListener("click", async () => {
  if (!isPausedLocally) {
    isPausedLocally = true;
    btnPause.textContent = "Resume";
    await sendToContent({ type: RedBinMessageType.PAUSE });
  } else {
    isPausedLocally = false;
    btnPause.textContent = "Pause";
    await sendToContent({ type: RedBinMessageType.RESUME });
  }
});

btnCancel.addEventListener("click", async () => {
  await sendToContent({ type: RedBinMessageType.CANCEL });
  showProgress(false);
  statusText.textContent = "Cancelled.";
});

function openDonation() {
  chrome.tabs.create({ url: PAYPAL_DONATION_URL });
}

btnDonate.addEventListener("click", openDonation);
modalDonate.addEventListener("click", openDonation);

modalCancel.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  modalOverlay.classList.remove("flex");
});

modalConfirm.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  modalOverlay.classList.remove("flex");
  startCleanAll();
});


type MessageHandler<K extends RedBinMessage["type"]> = (msg: Extract<RedBinMessage, { type: K }>) => void;
type PopupHandlerMap = { [K in RedBinMessage["type"]]?: MessageHandler<K> };

const popupHandlers: PopupHandlerMap = {
  [RedBinMessageType.PROGRESS]: (msg) => {
    if (!isRunning) showProgress(true);
    updateProgress(msg.removed, msg.total, msg.percentage, msg.currentStep);
  },
  [RedBinMessageType.FINISHED]: (msg) => {
    showProgress(false);
    statusText.textContent = `Done! Removed ${msg.removed} video${msg.removed !== 1 ? "s" : ""}.`;
  },
  [RedBinMessageType.ERROR]: (msg) => {
    showProgress(false);
    statusText.textContent = `Error: ${msg.error}`;
  },
  [RedBinMessageType.SELECTION_CHANGED]: (msg) => {
    statusText.textContent = `${msg.selected} video${msg.selected !== 1 ? "s" : ""} selected.`;
  },
};

chrome.runtime.onMessage.addListener((message: RedBinMessage) => {
  (popupHandlers[message.type] as MessageHandler<typeof message.type> | undefined)?.(message);
});

init();
