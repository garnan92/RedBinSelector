import "./options.css";
import { getSettings, saveSettings } from "../shared/storage";
import { ThemeMode, CleaningSpeed } from "../shared/types";
import { SAVE_MESSAGE_DURATION_MS } from "../shared/constants";

async function init() {
  const settings = await getSettings();

  const themeInput = document.querySelector<HTMLInputElement>(`input[name="theme"][value="${settings.theme}"]`);
  if (themeInput) themeInput.checked = true;

  const speedInput = document.querySelector<HTMLInputElement>(`input[name="speed"][value="${settings.speed}"]`);
  if (speedInput) speedInput.checked = true;

  const confirmCb = document.getElementById("confirm-before-cleaning") as HTMLInputElement;
  confirmCb.checked = settings.confirmBeforeCleaning;
}

document.getElementById("btn-save")?.addEventListener("click", async () => {
  const themeEl = document.querySelector<HTMLInputElement>("input[name='theme']:checked");
  const speedEl = document.querySelector<HTMLInputElement>("input[name='speed']:checked");
  const confirmEl = document.getElementById("confirm-before-cleaning") as HTMLInputElement;

  await saveSettings({
    theme: (themeEl?.value ?? "system") as ThemeMode,
    speed: (speedEl?.value ?? "normal") as CleaningSpeed,
    confirmBeforeCleaning: confirmEl.checked,
  });

  const msg = document.getElementById("save-msg")!;
  msg.classList.remove("hidden");
  setTimeout(() => msg.classList.add("hidden"), SAVE_MESSAGE_DURATION_MS);
});

init();
