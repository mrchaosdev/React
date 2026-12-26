import { useId, useRef, useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export type OtpInputProps = {
  length?: number;
  label?: string;
  /** Return false when the code is wrong. */
  onComplete?: (code: string) => boolean | void | Promise<boolean | void>;
  className?: string;
};

/** One real input, drawn as separate boxes. Paste, autofill and backspace need no extra code. */
export function OtpInput({ length = 6, label = "Code from your message", onComplete, className }: OtpInputProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [state, setState] = useState<"typing" | "checking" | "right" | "wrong">("typing");
  const shake = useAnimationControls();
  const reduced = useReducedMotion();

  async function change(raw: string) {
    if (state === "checking" || state === "right") return;
    const next = raw.replace(/\D/g, "").slice(0, length);
    setCode(next);
    setState("typing");
    if (next.length < length) return;
    setState("checking");
    if ((await onComplete?.(next)) !== false) return setState("right");
    setState("wrong");
    if (!reduced) await shake.start({ x: [0, -9, 8, -6, 4, 0], transition: { duration: 0.4 } });
    setCode("");
    input.current?.focus();
  }

  return (
    <div className={cn("w-full max-w-sm", className)}>
      <label htmlFor={id} className="mb-2.5 block text-sm font-medium">{label}</label>
      <motion.div animate={shake} className="relative">
        <div aria-hidden className="grid gap-2" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}>
          {Array.from({ length }, (_, i) => {
            const here = focused && i === Math.min(code.length, length - 1) && state !== "right";
            return (
              <span
                key={i}
                className={cn(
                  "grid aspect-[4/5] max-h-16 w-full place-items-center rounded-[var(--radius-md)] border-2 bg-[var(--surface)] text-2xl font-semibold tabular-nums transition-colors duration-200",
                  here ? "border-[var(--foreground)]" : "border-[var(--border-strong)]",
                  state === "right" && "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]",
                  state === "checking" && "opacity-60",
                )}
                style={{ transitionDelay: state === "right" ? `${i * 45}ms` : undefined }}
              >
                {code[i] ? (
                  <motion.span key={code[i]} initial={reduced ? false : { y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 600, damping: 30 }}>
                    {code[i]}
                  </motion.span>
                ) : here ? (
                  <span className="h-6 w-0.5 animate-pulse bg-current motion-reduce:animate-none" />
                ) : null}
              </span>
            );
          })}
        </div>
        <input
          ref={input}
          id={id}
          value={code}
          onChange={(event) => change(event.target.value)}
          onFocus={(event) => { setFocused(true); event.target.setSelectionRange(length, length); }}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={state === "wrong"}
          aria-describedby={`${id}-state`}
          className="absolute inset-0 size-full cursor-text opacity-0"
        />
      </motion.div>
      <p id={`${id}-state`} role="status" className="mt-2.5 min-h-5 text-sm text-[var(--muted)]">
        {state === "wrong" ? "That code is not right. Try again." : state === "right" ? "That is the one." : state === "checking" ? "Checking" : ""}
      </p>
    </div>
  );
}
