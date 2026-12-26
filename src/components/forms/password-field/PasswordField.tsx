import { useEffect, useId, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

export type PasswordFieldProps = {
  label?: string;
  minLength?: number;
  onChange?: (password: string, good: boolean) => void;
  className?: string;
};

const COMMON = /^(password|qwerty|letmein|welcome|admin|iloveyou|abc123|\d+)[\d!]*$/i;

/** The first thing worth fixing, or nothing when it is fine. Length counts most. */
function advise(password: string, minLength: number) {
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]|_/, /\s/].filter((kind) => kind.test(password)).length;
  const short = minLength - password.length;
  if (!password) return { level: 0, advice: `At least ${minLength} letters. A few words in a row works well.` };
  if (COMMON.test(password)) return { level: 1, advice: "People guess that one first. Try something of your own." };
  if (new Set(password).size < 5) return { level: 1, advice: "Too many of the same letter." };
  if (short > 0) return { level: short > 4 ? 1 : 2, advice: `${short} more to go.` };
  if (password.length < minLength + (kinds > 2 ? 2 : 6)) return { level: 3, advice: "Good. Another word would make it better." };
  return { level: 4, advice: "That is a strong one." };
}

export function PasswordField({ label = "New password", minLength = 10, onChange, className }: PasswordFieldProps) {
  const id = useId();
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [spoken, setSpoken] = useState("");
  const { level, advice } = advise(password, minLength);

  useEffect(() => {
    if (!password) return setSpoken("");
    const pause = setTimeout(() => setSpoken(advice), 900);
    return () => clearTimeout(pause);
  }, [password, advice]);

  return (
    <div className={cn("w-full max-w-sm", className)}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      <div className="relative overflow-hidden rounded-[var(--radius-md)] border-2 border-[var(--border-strong)] bg-[var(--surface)] transition-colors focus-within:border-[var(--foreground)]">
        <input
          id={id}
          type={shown ? "text" : "password"}
          autoComplete="new-password"
          autoCapitalize="off"
          spellCheck={false}
          value={password}
          aria-describedby={`${id}-advice`}
          onChange={(event) => { const next = event.target.value; setPassword(next); onChange?.(next, advise(next, minLength).level >= 3); }}
          className="h-14 w-full bg-transparent pr-14 pb-1 pl-4 text-lg outline-none focus-visible:outline-none"
        />
        <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)} className="absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--foreground)]">
          {shown ? <EyeOff aria-hidden className="size-4.5" /> : <Eye aria-hidden className="size-4.5" />}
        </button>
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-[var(--primary)] transition-transform duration-500 ease-[cubic-bezier(.2,.9,.3,1)] motion-reduce:transition-none" style={{ transform: `scaleX(${level / 4})` }} />
      </div>
      <p id={`${id}-advice`} className="mt-2.5 flex min-h-5 items-center gap-1.5 text-sm text-[var(--muted)]">
        {level === 4 ? <Check aria-hidden className="size-4 text-[var(--primary-text)]" /> : null}
        {advice}
      </p>
      <p role="status" className="sr-only">{spoken}</p>
    </div>
  );
}
