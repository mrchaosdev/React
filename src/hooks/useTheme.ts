import { useCallback, useEffect, useState } from "react";
import type { ThemeMode, ThemePreset } from "@/types/theme";

const MODE_KEY = "chaos-ui:mode";
const PRESET_KEY = "chaos-ui:preset";

function readStored<T extends string>(key: string, fallback: T): T {
  try {
    return (localStorage.getItem(key) as T) || fallback;
  } catch {
    return fallback;
  }
}

export function useTheme() {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    readStored<ThemeMode>(MODE_KEY, "dark"),
  );
  const [preset, setPresetState] = useState<ThemePreset>(() =>
    readStored<ThemePreset>(PRESET_KEY, "default"),
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.classList.toggle("light", mode === "light");
    root.style.colorScheme = mode;
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {
      /* private mode — the theme just won't persist */
    }
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    if (preset === "default") root.removeAttribute("data-preset");
    else root.setAttribute("data-preset", preset);
    try {
      localStorage.setItem(PRESET_KEY, preset);
    } catch {
      /* ignore */
    }
  }, [preset]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);
  const toggleMode = useCallback(
    () => setModeState((m) => (m === "dark" ? "light" : "dark")),
    [],
  );
  const setPreset = useCallback((next: ThemePreset) => setPresetState(next), []);

  return { mode, preset, setMode, toggleMode, setPreset };
}
