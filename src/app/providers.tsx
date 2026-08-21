import { createContext, use, type ReactNode } from "react";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeState } from "@/types/theme";

const ThemeContext = createContext<ThemeState | null>(null);

export function useThemeContext() {
  const context = use(ThemeContext);
  if (!context) throw new Error("useThemeContext must be used inside Providers");
  return context;
}

export function Providers({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}
