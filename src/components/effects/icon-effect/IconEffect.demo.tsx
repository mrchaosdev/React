import { useState } from "react";
import {
  ArrowRight,
  Atom,
  Bell,
  Heart,
  RefreshCw,
  Sparkles,
  Star,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { IconEffect, type IconEffectKind } from "./IconEffect";

const EFFECTS: Array<{ effect: IconEffectKind; Icon: typeof Bell }> = [
  { effect: "bounce", Icon: Bell },
  { effect: "spin", Icon: RefreshCw },
  { effect: "pulse", Icon: Heart },
  { effect: "wiggle", Icon: TriangleAlert },
  { effect: "flip", Icon: Star },
  { effect: "glow", Icon: Sparkles },
  { effect: "nudge", Icon: ArrowRight },
  { effect: "orbit", Icon: Atom },
];

/**
 * The trigger is a control rather than a fixed prop: on `hover` the grid is
 * still until you point at it, which is the real behaviour but shows nothing
 * in a gallery thumbnail. `always` is the default here so the effects are
 * visible without interaction.
 */
export default function IconEffectDemo() {
  const [trigger, setTrigger] = useState<"hover" | "always">("always");

  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)]">
      <div className="grid grid-cols-4 gap-px bg-[var(--border)]">
        {EFFECTS.map(({ effect, Icon }) => (
          <div
            key={effect}
            className="flex flex-col items-center justify-center gap-2 bg-[var(--surface)] px-2 py-4"
          >
            <IconEffect
              effect={effect}
              trigger={trigger}
              speed={effect === "spin" || effect === "orbit" ? 2 : 0.7}
              color="var(--primary)"
              className="text-[var(--primary)]"
            >
              <Icon className="size-5" aria-hidden />
            </IconEffect>
            <span className="font-mono text-[10px] text-[var(--muted)]">{effect}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-3 py-2.5">
        <div className="flex gap-1.5">
          {(["always", "hover"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={trigger === option}
              onClick={() => setTrigger(option)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[10px] tracking-wide transition-colors",
                trigger === option
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]",
              )}
            >
              {option}
            </button>
          ))}
        </div>

        {/* The point of trigger="hover": the icon reacts to the button, not
            to the icon's own two square centimetres. */}
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 py-2 text-xs font-medium text-[var(--on-primary)]"
        >
          Continue
          <IconEffect effect="nudge" trigger="hover">
            <ArrowRight className="size-4" aria-hidden />
          </IconEffect>
        </button>
      </div>
    </div>
  );
}
