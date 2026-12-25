import { useId, useState } from "react";
import { Check, Copy } from "lucide-react";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export type HeroWorkbenchProps = {
  title?: string;
  description?: string;
  cta?: string;
  onCta?: () => void;
};

const CONTROLS = [
  { key: "size", label: "Spacing", min: 8, max: 48, step: 1 },
  { key: "dotSize", label: "Dot size", min: 0.5, max: 6, step: 0.5 },
] as const;

/** The product demo is the hero: tune a real component and take the JSX. */
export function HeroWorkbench({
  title = "Tune it here, paste it there",
  description = "Drag the sliders. The panel is the real DotGrid component, and the code under it is what you would write.",
  cta = "Browse all components",
  onCta,
}: HeroWorkbenchProps) {
  const id = useId();
  const [values, setValues] = useState({ size: 22, dotSize: 1.5 });
  const { copied, copy } = useCopyToClipboard();
  const [fade, setFade] = useState(true);
  const [spotlight, setSpotlight] = useState(false);
  const code = `<DotGrid size={${values.size}} dotSize={${values.dotSize}} fade={${fade}} spotlight={${spotlight}} />`;

  return (
    <section className="w-full py-10 md:py-16">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div>
          <h1 className="font-display text-5xl leading-[0.98] font-bold tracking-tight text-balance break-words sm:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-[var(--muted)]">{description}</p>

          <div className="mt-8 max-w-md space-y-4">
            {CONTROLS.map((control) => (
              <div key={control.key} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
                <label htmlFor={`${id}-${control.key}`}>{control.label}</label>
                <input
                  id={`${id}-${control.key}`}
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={values[control.key]}
                  onChange={(event) =>
                    setValues((previous) => ({ ...previous, [control.key]: Number(event.target.value) }))
                  }
                  className="w-full accent-[var(--primary)]"
                />
                <output className="text-right font-mono text-xs text-[var(--muted)] tabular-nums">
                  {values[control.key]}
                </output>
              </div>
            ))}
            {(
              [
                ["Fade edges", fade, setFade],
                ["Follow pointer", spotlight, setSpotlight],
              ] as const
            ).map(([name, checked, set]) => (
              <label key={name} className="flex w-fit items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) => set(event.target.checked)}
                  className="size-4 accent-[var(--primary)]"
                />
                {name}
              </label>
            ))}
          </div>

          <Button size="lg" className="mt-8" onClick={onCta}>
            {cta}
          </Button>
        </div>

        <div className="min-w-0 border border-[var(--border-strong)]">
          <div className="relative min-h-72 overflow-hidden sm:min-h-[26rem]">
            <DotGrid {...values} fade={fade} spotlight={spotlight} color="var(--foreground)" />
          </div>
          <div className="flex items-start gap-3 border-t border-[var(--border)] bg-[var(--surface)] p-4">
            <pre className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              <code>{code}</code>
            </pre>
            <Button variant="outline" size="sm" onClick={() => copy(code)}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HeroWorkbench;
