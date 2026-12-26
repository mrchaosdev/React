import { useRef } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/cn";

export type ThemeSwitchProps = {
  dark: boolean;
  onChange: (dark: boolean) => void;
  /** Spread the new colours over the page from the button. */
  reveal?: boolean;
  className?: string;
};

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);

export function ThemeSwitch({ dark, onChange, reveal = true, className }: ThemeSwitchProps) {
  const ref = useRef<HTMLButtonElement>(null);

  function flip() {
    const box = ref.current?.getBoundingClientRect();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reveal || calm || !box || !document.startViewTransition) return onChange(!dark);

    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    // the default cross-fade would show through the circle
    const style = document.createElement("style");
    style.textContent = "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}";
    document.head.append(style);
    const change = document.startViewTransition(() => flushSync(() => onChange(!dark)));
    change.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
          { duration: 520, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {});
    change.finished.finally(() => style.remove());
  }

  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={flip}
      className={cn("group grid size-14 place-items-center rounded-full bg-[var(--surface-3)] text-[var(--foreground)] transition-transform active:scale-90", className)}
    >
      <svg viewBox="0 0 48 48" aria-hidden className="size-9 overflow-visible">
        <defs>
          <mask id="theme-switch-bite">
            <rect width="48" height="48" fill="#fff" />
            <circle r="12" cy="17" fill="#000" className="transition-[cx] duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none" style={{ cx: dark ? "31px" : "56px" }} />
          </mask>
        </defs>
        <circle cx="24" cy="24" fill="currentColor" mask="url(#theme-switch-bite)" className="transition-[r] duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none" style={{ r: dark ? "15px" : "9px" }} />
        <g className="origin-center transition-[rotate] duration-700 ease-out motion-reduce:transition-none" style={{ rotate: dark ? "-70deg" : "0deg" }}>
          {RAYS.map((turn, i) => (
            <g key={turn} transform={`rotate(${turn} 24 24)`}>
              <path d="M24 3V8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="transition-[scale,opacity] duration-300 motion-reduce:transition-none" style={{ transformOrigin: "24px 14px", scale: dark ? "0" : "1", opacity: dark ? 0 : 1, transitionDelay: dark ? "0ms" : `${160 + i * 25}ms` }} />
            </g>
          ))}
        </g>
      </svg>
    </button>
  );
}
