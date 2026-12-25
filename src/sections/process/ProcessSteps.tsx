import { Check, Copy } from "lucide-react";
import { Container } from "@/components/ui/container/Container";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export type ProcessStepsProps = {
  title?: string;
  description?: string;
  steps?: { title: string; body: string; code: string }[];
};

const DEFAULT_STEPS = [
  {
    title: "Copy the folder",
    body: "Take the component folder from the source viewer and drop it into your project.",
    code: "src/components/effects/glow-border/",
  },
  {
    title: "Install what it lists",
    body: "Each component names its dependencies. Many need nothing beyond React and Tailwind.",
    code: "npm install clsx tailwind-merge",
  },
  {
    title: "Render it",
    body: "Import it like your own code, because now it is.",
    code: 'import { GlowBorder } from "./glow-border/GlowBorder";',
  },
];

function Step({ step, number }: { step: { title: string; body: string; code: string }; number: number }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <li className="grid gap-4 border-t border-[var(--border)] py-8 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-8">
      <span aria-hidden className="font-display text-6xl leading-none font-extrabold text-[var(--primary)] tabular-nums">
        {number}
      </span>
      <div className="min-w-0">
        <h3 className="text-xl font-semibold tracking-tight break-words">{step.title}</h3>
        <p className="mt-2 max-w-md leading-relaxed text-[var(--muted)]">{step.body}</p>
      </div>
      <div className="flex min-w-0 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--surface-2)] py-2 pr-2 pl-4">
        <code className="min-w-0 flex-1 overflow-x-auto py-1 font-mono text-xs whitespace-nowrap">{step.code}</code>
        <button
          type="button"
          onClick={() => copy(step.code)}
          aria-label={copied ? "Copied" : `Copy: ${step.title}`}
          className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--foreground)]"
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        </button>
      </div>
    </li>
  );
}

/** A real sequence, so it is numbered. Each row ends in something you can copy. */
export function ProcessSteps({
  title = "How it works",
  description = "Three steps, no account and no package to keep up to date.",
  steps = DEFAULT_STEPS,
}: ProcessStepsProps) {
  return (
    <section className="w-full py-10 md:py-16">
      <Container>
        <h2 className="font-display text-4xl font-bold tracking-tight break-words sm:text-5xl">{title}</h2>
        <p className="mt-3 max-w-xl text-[var(--muted)]">{description}</p>
        <ol className="mt-8">
          {steps.map((step, index) => (
            <Step key={step.title} step={step} number={index + 1} />
          ))}
        </ol>
      </Container>
    </section>
  );
}

export default ProcessSteps;
