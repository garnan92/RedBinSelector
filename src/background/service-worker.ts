import { RedBinMessage, RedBinMessageType } from "../shared/messages";
import { WATCH_LATER_URL } from "../shared/constants";

const FORWARDED_TYPES = new Set<RedBinMessageType>([
  RedBinMessageType.START_CLEAN_ALL,
  RedBinMessageType.START_SELECTOR,
  RedBinMessageType.CANCEL,
  RedBinMessageType.DELETE_SELECTED,
]);

chrome.runtime.onMessage.addListener((message: RedBinMessage, _sender, sendResponse) => {
  if (FORWARDED_TYPES.has(message.type)) {
    forwardToActiveTab(message);
    sendResponse({ ok: true });
  }
  return true;
});

async function forwardToActiveTab(message: RedBinMessage) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, message);
  }
}

chrome.action.onClicked.addListener(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.includes("youtube.com/playlist") || !tab.url.includes("list=WL")) {
    chrome.tabs.create({ url: WATCH_LATER_URL });
  }
});
