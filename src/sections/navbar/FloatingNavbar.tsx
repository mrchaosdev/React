import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/container/Container";
import { Button } from "@/components/ui/button/Button";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FloatingNavbarProps = {
  brand?: string;
  links?: { label: string; href: string }[];
  cta?: string;
  className?: string;
};

const DEFAULT_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
];

/**
 * Flat full-width bar that hides on scroll down and comes back on scroll up.
 * Direction is read from the scroll MotionValue — no scroll listener state.
 */
export function FloatingNavbar({
  brand = "Chaos",
  links = DEFAULT_LINKS,
  cta = "Get started",
  className,
}: FloatingNavbarProps) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [last, setLast] = useState(0);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useMotionValueEvent(scrollY, "change", (value) => {
    setSolid(value > 24);
    setHidden(value > last && value > 160);
    setLast(value);
  });

  useEffect(() => setLast(window.scrollY), []);

  return (
    <motion.header
      animate={{ y: hidden && !open && !focused ? -110 : 0 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
      onFocus={() => setFocused(true)}
      onBlur={(event) => setFocused(event.currentTarget.contains(event.relatedTarget))}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200",
        solid || open ? "border-[var(--border)] bg-[var(--background)]" : "border-transparent",
        className,
      )}
    >
      <Container as="nav" className="flex h-14 items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
          <span aria-hidden className="size-2 rounded-full bg-[var(--primary)]" />
          {brand}
        </a>

        <div className="mr-auto ml-6 hidden items-center gap-1 sm:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-[var(--radius-sm)] px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <Button size="sm">
            {cta}
          </Button>
          <button
            type="button"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen((value) => !value)}
            className="grid size-9 place-items-center rounded-[var(--radius-sm)] hover:bg-[var(--surface-2)] sm:hidden"
          >
            {open ? <X aria-hidden className="size-4" /> : <Menu aria-hidden className="size-4" />}
          </button>
        </div>
      </Container>
      {open ? (
        <ul className="border-t border-[var(--border)] px-2 py-2 sm:hidden">
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} onClick={() => setOpen(false)} className="block rounded-[var(--radius-sm)] px-3 py-3 text-sm hover:bg-[var(--surface-2)]">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </motion.header>
  );
}

export default FloatingNavbar;
