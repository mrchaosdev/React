import { cn } from "@/lib/cn";
import { Marquee } from "@/components/effects/marquee/Marquee";
import { Particles } from "@/components/backgrounds/particles/Particles";
import { Container } from "@/components/ui/container/Container";

const TAGS = [
  "glow-border",
  "spotlight",
  "magnetic",
  "tilt",
  "aurora",
  "particles",
  "scramble",
  "marquee",
];

const CELLS = [
  {
    title: "One effect, one component",
    body: "Every effect lives in its own folder with a demo, metadata and typed props. Nothing is a grab-bag file.",
    className: "md:col-span-7",
    visual: "marquee",
  },
  {
    title: "Weight stated up front",
    body: "Light, medium or heavy, so you know before you ship it.",
    className: "md:col-span-5",
    visual: "meter",
  },
  {
    title: "Pointer aware",
    body: "Cursor effects turn themselves off on touch instead of burning battery.",
    className: "md:col-span-4",
    visual: "particles",
  },
  {
    title: "Token driven",
    body: "No hardcoded hex. Swap a preset and the whole library follows.",
    className: "md:col-span-3",
    visual: "swatches",
  },
  {
    title: "Composable by design",
    body: "Effects wrap other effects like any React element.",
    className: "md:col-span-5",
    visual: "stack",
  },
];

function Visual({ kind }: { kind: string }) {
  if (kind === "marquee") {
    return (
      <div className="mt-6">
        <Marquee speed={26}>
          {TAGS.map((tag) => (
            <span
              key={tag}
              className="border border-[var(--border)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)]"
            >
              {tag}
            </span>
          ))}
        </Marquee>
      </div>
    );
  }

  if (kind === "meter") {
    return (
      <div className="mt-6 space-y-2">
        {[
          { label: "css", value: 22 },
          { label: "motion", value: 55 },
          { label: "canvas", value: 82 },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="w-14 font-mono text-[10px] text-[var(--muted)]">
              {row.label}
            </span>
            <span className="h-1.5 flex-1 overflow-hidden bg-[var(--surface-3)]">
              <span
                className="block h-full bg-[var(--primary)]"
                style={{ width: `${row.value}%` }}
              />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "particles") {
    return (
      <div className="relative mt-6 h-24 overflow-hidden border border-[var(--border)]">
        <Particles count={34} connect />
      </div>
    );
  }

  if (kind === "swatches") {
    return (
      <div className="mt-6 flex gap-2">
        {["--primary", "--secondary", "--accent", "--surface-3"].map((token) => (
          <span
            key={token}
            className="h-10 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)]"
            style={{ background: `var(${token})` }}
          />
        ))}
      </div>
    );
  }

  return (
    <pre className="mt-6 overflow-x-auto border border-[var(--border)] p-4 font-mono text-xs leading-relaxed">
      {"<Tilt>\n  <Spotlight>\n    <Card />\n  </Spotlight>\n</Tilt>"}
    </pre>
  );
}

export function FeatureBento() {
  return (
    <section id="features" className="w-full py-10 md:py-16">
      <Container>
        <h2 className="max-w-xl font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Small pieces that stack
        </h2>
        <div className="mt-8 grid border-t border-[var(--border-strong)] md:grid-cols-12">
          {CELLS.map((cell) => (
            <div
              key={cell.title}
              className={cn(
                "min-w-0 border-b border-[var(--border)] py-6 md:px-6 md:first:pl-0 md:[&:nth-child(2)]:border-l md:[&:nth-child(2)]:pr-0 md:[&:nth-child(3)]:pl-0 md:[&:nth-child(4)]:border-x md:[&:nth-child(5)]:pr-0",
                cell.className,
              )}
            >
              <h3 className="text-lg font-semibold tracking-tight">{cell.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--muted)]">{cell.body}</p>
              <Visual kind={cell.visual} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default FeatureBento;
