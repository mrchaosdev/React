import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Github, Menu, Moon, Search, Sun, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { navigation, repoUrl, site } from "@/config/site";
import { useThemeContext } from "@/app/providers";
import { saved } from "@/lib/stored-list";
import { Container } from "@/components/ui/container/Container";
import { CommandPalette } from "./CommandPalette";
import { PresetMenu } from "./home/PresetMenu";

export function SiteHeader() {
  const { mode, toggleMode, preset, setPreset } = useThemeContext();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  // SSR and first paint say Ctrl; Apple platforms switch after mount
  const [modKey, setModKey] = useState("Ctrl ");
  const navigate = useNavigate();
  const savedCount = saved.use().length;

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setModKey("⌘");
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      document.getElementById("menu-toggle")?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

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
      // "/" opens it too, unless somebody is typing a slash
      const typing = (event.target as Element | null)?.closest?.("input, textarea, select, [contenteditable]");
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-[var(--background)] transition-colors duration-[var(--dur-base)]",
          scrolled || menuOpen ? "border-[var(--border)]" : "border-transparent",
        )}
      >
        <Container>
          <div className="flex h-14 items-center justify-between gap-4">
            <Link to="/" className="group flex items-center gap-2.5">
              <span className="font-display text-lg font-bold tracking-tight">
                {site.name}
              </span>
              <span className="hidden font-mono text-[11px] text-[var(--muted)] sm:inline">
                {site.version}
              </span>
            </Link>

            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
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
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-haspopup="dialog"
                className="hidden items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] py-1.5 pr-1.5 pl-3 text-xs text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)] sm:flex"
              >
                <Search aria-hidden className="size-3.5" />
                Search
                <kbd className="rounded bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[10px]">
                  {modKey}K
                </kbd>
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Search"
                aria-haspopup="dialog"
                className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] sm:hidden"
              >
                <Search aria-hidden className="size-4" />
              </button>

              <Link
                to="/saved"
                aria-label={`Saved, ${savedCount}`}
                className="flex h-9 min-w-9 items-center justify-center gap-1 rounded-[var(--radius-sm)] px-2 text-xs text-[var(--muted)] tabular-nums transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                <Bookmark aria-hidden className={cn("size-4", savedCount > 0 && "fill-[var(--primary)] stroke-[var(--primary-text)]")} />
                {savedCount || null}
              </Link>

              <PresetMenu preset={preset} onChange={setPreset} />

              <button
                type="button"
                aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                onClick={toggleMode}
                className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                {mode === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
              </button>

              {repoUrl ? (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="hidden size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] sm:grid"
                >
                  <Github aria-hidden className="size-4" />
                </a>
              ) : null}

              <button
                id="menu-toggle"
                type="button"
                aria-label="Menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenuOpen((open) => !open)}
                className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] md:hidden"
              >
                {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            </div>
          </div>
        </Container>

        {menuOpen ? (
          <div id="mobile-menu" className="border-t border-[var(--border)] bg-[var(--surface)] md:hidden">
            <Container>
              <nav aria-label="Mobile" className="flex flex-col py-2">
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
