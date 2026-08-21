import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button/Button";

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
 * Pill navbar that hides on scroll down and comes back on scroll up.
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

  useMotionValueEvent(scrollY, "change", (value) => {
    setSolid(value > 24);
    setHidden(value > last && value > 160);
    setLast(value);
  });

  useEffect(() => setLast(window.scrollY), []);

  return (
    <motion.header
      animate={{ y: hidden ? -110 : 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className={cn("fixed inset-x-0 top-4 z-50 px-4", className)}
    >
      <nav
        className={cn(
          "mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 rounded-full border px-3 pl-5 transition-colors duration-300",
          solid
            ? "border-[var(--border)] bg-[color-mix(in_oklab,var(--surface)_75%,transparent)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <a href="#top" className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-2 rounded-full bg-[var(--primary)]" />
          {brand}
        </a>

        <div className="hidden items-center gap-1 sm:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <Button size="sm" className="rounded-full">
          {cta}
        </Button>
      </nav>
    </motion.header>
  );
}

export default FloatingNavbar;
