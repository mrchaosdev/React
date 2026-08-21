export type ThemeMode = "dark" | "light";

export type ThemePreset =
  | "default"
  | "web3"
  | "cyber"
  | "terminal"
  | "ai-saas"
  | "neon"
  | "monochrome"
  | "luxury";

export type ThemeState = {
  mode: ThemeMode;
  preset: ThemePreset;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setPreset: (preset: ThemePreset) => void;
};
