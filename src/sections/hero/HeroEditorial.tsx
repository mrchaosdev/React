import type { ReactNode } from "react";
import { TopographicLines } from "@/components/backgrounds/topographic-lines/TopographicLines";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";
import { Particles } from "@/components/backgrounds/particles/Particles";
import { LineRevealText } from "@/components/text/line-reveal-text/LineRevealText";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

export type HeroEditorialProps = {
  title?: string;
  description?: string;
  primaryCta?: string;
  secondaryCta?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  /** Up to three captioned live pieces; the first gets the most room. */
  specimens?: { name: string; node: ReactNode }[];
};

const DEFAULT_SPECIMENS = [
  {
    name: "Topographic lines",
    node: (
      <TopographicLines
        className="size-full"
        color="var(--primary)"
        secondaryColor="var(--secondary)"
        accentColor="var(--accent)"
        backgroundColor="var(--surface)"
      />
    ),
  },
  { name: "Particles", node: <Particles count={60} connect repel /> },
  { name: "Dot grid", node: <DotGrid spotlight size={20} color="var(--muted)" /> },
];

const SPANS = ["sm:col-span-6 h-64 sm:h-80", "sm:col-span-4 h-48 sm:h-64", "sm:col-span-2 h-40 sm:h-48"];

/** Left-set editorial hero: headline, an offset standfirst, then a row of captioned specimens. */
export function HeroEditorial({
  title = "Motion you can read the source of",
  description = "Placeholder standfirst. Two sentences on what the product is and who it is for work better here than a slogan.",
  primaryCta = "Get the code",
  secondaryCta = "Read the docs",
  onPrimary,
  onSecondary,
  specimens = DEFAULT_SPECIMENS,
}: HeroEditorialProps) {
  return (
    <section className="w-full pt-16 pb-10 sm:pt-20">
      <Container>
        <LineRevealText
          as="h1"
          text={title}
          className="max-w-[14ch] font-display text-[clamp(2.75rem,8.5vw,7.5rem)] leading-[0.94] font-extrabold tracking-[-0.04em] break-words"
        />

        <div className="mt-8 grid gap-6 md:grid-cols-12 md:items-start">
          <p className="max-w-md text-lg leading-relaxed text-[var(--muted)] md:col-span-5 md:col-start-6">
            {description}
          </p>
          <div className="flex flex-wrap gap-3 md:col-span-2 md:col-start-11 md:flex-col">
            <Button size="lg" onClick={onPrimary}>
              {primaryCta}
            </Button>
            <Button size="lg" variant="ghost" onClick={onSecondary}>
              {secondaryCta}
            </Button>
          </div>
        </div>

        <div className="mt-10 grid gap-x-4 gap-y-8 sm:grid-cols-12 sm:items-end">
          {specimens.slice(0, 3).map((specimen, index) => (
            <figure key={specimen.name} className={SPANS[index]?.split(" ")[0]}>
              <div
                className={`relative isolate overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] ${SPANS[index]?.split(" ").slice(1).join(" ")}`}
              >
                {specimen.node}
              </div>
              <figcaption className="mt-2 text-sm text-[var(--muted)]">{specimen.name}</figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default HeroEditorial;
