export type RedBinMode = "clean_all" | "selector";

export type ThemeMode = "system" | "dark" | "light";
export type CleaningSpeed = "slow" | "normal" | "fast";

export interface ExtensionSettings {
  theme: ThemeMode;
  speed: CleaningSpeed;
  confirmBeforeCleaning: boolean;
}
