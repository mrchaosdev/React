import { useId, useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";
import { Spinner } from "@/components/loaders/spinner/Spinner";

export type CTAEmailProps = {
  title?: string;
  description?: string;
  label?: string;
  cta?: string;
  successMessage?: string;
  /** Throw (or reject) to show the error state. Without it the form only demos its states. */
  onSubmit?: (email: string) => void | Promise<void>;
};

type Status = "idle" | "sending" | "done" | "failed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** One field, one button, every state spelled out. */
export function CTAEmail({
  title = "Hear about new components",
  description = "Placeholder copy: say what you send, how often, and how to stop it.",
  label = "Email address",
  cta = "Subscribe",
  successMessage = "You are on the list.",
  onSubmit,
}: CTAEmailProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError(value ? "That address is incomplete. Use the form name@domain.com." : "Enter your email address.");
      input.current?.focus();
      return;
    }
    setError("");
    setStatus("sending");
    try {
      await (onSubmit ? onSubmit(value) : new Promise((resolve) => setTimeout(resolve, 900)));
      setStatus("done");
    } catch {
      setStatus("failed");
      setError("The request did not go through. Check your connection and try again.");
    }
  }

  return (
    <section className="w-full py-10 md:py-16">
      <Container className="grid gap-10 md:grid-cols-2 md:items-end md:gap-16">
        <div>
          <h2 className="font-display text-4xl leading-[1.04] font-bold tracking-tight text-balance break-words sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-[var(--muted)]">{description}</p>
        </div>

        {status === "done" ? (
          <p role="status" className="flex items-center gap-3 border-b-2 border-[var(--primary)] pb-4 text-lg">
            <Check aria-hidden className="size-5 shrink-0 text-[var(--primary)]" />
            <span className="min-w-0 break-words">
              {successMessage} <span className="text-[var(--muted)]">{email.trim()}</span>
            </span>
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <label htmlFor={id} className="text-sm font-medium">
              {label}
            </label>
            <div className="mt-2 flex flex-col gap-3 border-b-2 border-[var(--border-strong)] pb-3 transition-colors focus-within:border-[var(--primary)] sm:flex-row sm:items-center">
              <input
                ref={input}
                id={id}
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                placeholder="name@domain.com…"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={`${id}-message`}
                className="min-w-0 flex-1 bg-transparent py-2 text-xl placeholder:text-[var(--muted)]"
              />
              <Button type="submit" size="lg" aria-busy={status === "sending"}>
                {status === "sending" ? <Spinner size={16} color="currentColor" /> : null}
                {cta}
              </Button>
            </div>
            <p id={`${id}-message`} aria-live="polite" className="mt-3 min-h-5 text-sm">
              {error}
            </p>
          </form>
        )}
      </Container>
    </section>
  );
}

export default CTAEmail;
