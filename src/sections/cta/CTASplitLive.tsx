import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { HexMesh } from "@/components/backgrounds/hex-mesh/HexMesh";
import { TopographicLines } from "@/components/backgrounds/topographic-lines/TopographicLines";
import { WaveField } from "@/components/backgrounds/wave-field/WaveField";
import { Button } from "@/components/ui/button/Button";

export type CTASplitLiveProps = {
  title?: string;
  description?: string;
  cta?: string;
  onCta?: () => void;
  /** Named live visuals for the right-hand pane. */
  visuals?: { id: string; label: string; node: ReactNode }[];
};

const COLORS = {
  color: "var(--primary)",
  secondaryColor: "var(--secondary)",
  accentColor: "var(--accent)",
  backgroundColor: "var(--background)",
  className: "size-full",
};

const DEFAULT_VISUALS = [
  { id: "topo", label: "Topographic", node: <TopographicLines {...COLORS} /> },
  { id: "wave", label: "Waves", node: <WaveField {...COLORS} /> },
  { id: "hex", label: "Hex mesh", node: <HexMesh {...COLORS} /> },
];

/** Full-bleed split: the offer on the left, a running component on the right. */
export function CTASplitLive({
  title = "Try it before you copy it",
  description = "The pane beside this text is the component itself, running. Switch it, move your pointer over it, then take the folder.",
  cta = "Browse components",
  onCta,
  visuals = DEFAULT_VISUALS,
}: CTASplitLiveProps) {
  const [active, setActive] = useState(0);
  const current = visuals[active] ?? visuals[0];

  return (
    <section className="grid w-full border-y border-[var(--border)] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col justify-center gap-6 px-5 py-14 sm:px-10 md:py-20 lg:px-14">
        <h2 className="font-display text-4xl leading-[1.02] font-bold tracking-tight text-balance break-words lg:text-6xl">
          {title}
        </h2>
        <p className="max-w-md leading-relaxed text-[var(--muted)]">{description}</p>
        <Button size="lg" variant="outline" className="self-start" onClick={onCta}>
          {cta}
          <ArrowRight aria-hidden />
        </Button>
      </div>

      <div className="relative min-h-80 border-t border-[var(--border)] md:min-h-[30rem] md:border-t-0 md:border-l">
        <div className="absolute inset-0" key={current?.id}>
          {current?.node}
        </div>
        {visuals.length > 1 ? (
          <div
            role="group"
            aria-label="Live visual"
            className="absolute inset-x-3 bottom-3 z-20 flex w-fit max-w-full flex-wrap gap-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] p-1"
          >
            {visuals.map((visual, index) => (
              <button
                key={visual.id}
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className="rounded-[var(--radius-sm)] px-3 py-1.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--foreground)] aria-pressed:bg-[var(--surface-3)] aria-pressed:text-[var(--foreground)]"
              >
                {visual.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default CTASplitLive;
