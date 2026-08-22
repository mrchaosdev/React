import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Command, Github, Menu, Moon, Palette, Search, Sun, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { navigation, site, themePresets } from "@/config/site";
import { useThemeContext } from "@/app/providers";
import { Container } from "@/components/ui/container/Container";
import { CommandPalette } from "./CommandPalette";
import type { ThemePreset } from "@/types/theme";

export function SiteHeader() {
  const { mode, toggleMode, preset, setPreset } = useThemeContext();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [presetOpen, setPresetOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-colors duration-300",
          scrolled
            ? "border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_82%,transparent)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <Link to="/" className="group flex items-center gap-2.5">
              <span className="relative grid size-7 place-items-center rounded-[8px] bg-[linear-gradient(135deg,var(--primary),var(--secondary))] text-[13px] font-black text-white">
                C
              </span>
              <span className="text-sm font-semibold tracking-tight">
                {site.name}
              </span>
              <span className="hidden rounded-full bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] sm:inline">
                {site.version}
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "relative rounded-[var(--radius-sm)] px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive ? (
                        <span className="absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-[var(--primary)]" />
                      ) : null}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPaletteOpen(true)}
                aria-label="Search"
                className="hidden items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] py-1.5 pr-1.5 pl-3 text-xs text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)] sm:flex"
              >
                <Command className="size-3.5" />
                Search
                <kbd className="rounded bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
              <button
                onClick={() => setPaletteOpen(true)}
                aria-label="Search"
                className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] sm:hidden"
              >
                <Search className="size-4" />
              </button>

              <div className="relative">
                <button
                  aria-label="Theme preset"
                  onClick={() => setPresetOpen((open) => !open)}
                  onBlur={() => setTimeout(() => setPresetOpen(false), 120)}
                  className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
                >
                  <Palette className="size-4" />
                </button>
                {presetOpen ? (
                  <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--shadow-md)]">
                    {themePresets.map((item) => (
                      <button
                        key={item.id}
                        onMouseDown={() => setPreset(item.id as ThemePreset)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--surface-2)]",
                          preset === item.id
                            ? "text-[var(--primary)]"
                            : "text-[var(--muted)]",
                        )}
                      >
                        {item.label}
                        <span
                          className="size-2.5 rounded-full"
                          style={{
                            background:
                              preset === item.id
                                ? "var(--primary)"
                                : "var(--surface-3)",
                          }}
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <button
                aria-label="Toggle colour mode"
                onClick={toggleMode}
                className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                {mode === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
              </button>

              <a
                href={site.repo}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="hidden size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] sm:grid"
              >
                <Github className="size-4" />
              </a>

              <button
                aria-label="Menu"
                onClick={() => setMenuOpen((open) => !open)}
                className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] md:hidden"
              >
                {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            </div>
          </div>
        </Container>

        {menuOpen ? (
          <div className="border-t border-[var(--border)] bg-[var(--surface)] md:hidden">
            <Container>
              <nav className="flex flex-col py-2">
                {navigation.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between rounded-[var(--radius-sm)] px-2 py-2.5 text-sm",
                        isActive
                          ? "text-[var(--foreground)]"
                          : "text-[var(--muted)]",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {item.label}
                        {isActive ? (
                          <span className="size-1.5 rounded-full bg-[var(--primary)]" />
                        ) : null}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </Container>
          </div>
        ) : null}
      </header>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelect={(path) => {
          setPaletteOpen(false);
          navigate(path);
        }}
      />
    </>
  );
}
