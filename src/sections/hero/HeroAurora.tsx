import { ArrowRight, Github, Sparkles } from "lucide-react";
import { Aurora } from "@/components/backgrounds/aurora/Aurora";
import { GridBackground } from "@/components/backgrounds/grid-background/GridBackground";
import { SplitText } from "@/components/text/split-text/SplitText";
import { GradientText } from "@/components/text/gradient-text/GradientText";
import { BlurText } from "@/components/text/blur-text/BlurText";
import { Magnetic } from "@/components/effects/magnetic/Magnetic";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Button } from "@/components/ui/button/Button";
import { Badge } from "@/components/ui/badge/Badge";
import { Container } from "@/components/ui/container/Container";

export type HeroAuroraProps = {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
  primaryCta?: string;
  secondaryCta?: string;
};

/**
 * Composition, not a monolith: Aurora + Grid + SplitText + Magnetic + Reveal.
 * Every piece is its own registry component.
 */
export function HeroAurora({
  eyebrow = "v0.1 is live",
  title = "Build interfaces",
  highlight = "worth staring at",
  description = "A personal library of components, motion and experiments. Copy what you need, compose the rest.",
  primaryCta = "Explore components",
  secondaryCta = "GitHub",
}: HeroAuroraProps) {
  return (
    <section className="relative isolate overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
      <Aurora intensity={0.5} speed={22} />
      <GridBackground size={56} />

      <Container className="relative">
        <div className="flex flex-col items-center text-center">
          <Reveal direction="down" distance={12}>
            <Badge variant="primary" dot pulse className="mb-6">
              <Sparkles className="size-3" />
              {eyebrow}
            </Badge>
          </Reveal>

          <h1 className="max-w-4xl text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            <SplitText text={title} by="char" stagger={0.025} />{" "}
            <GradientText>
              <SplitText text={highlight} by="char" stagger={0.025} delay={0.3} />
            </GradientText>
          </h1>

          <BlurText
            text={description}
            className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
          />

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <Button size="lg" variant="gradient">
                {primaryCta}
                <ArrowRight />
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button size="lg" variant="outline">
                <Github />
                {secondaryCta}
              </Button>
            </Magnetic>
          </div>

          <Reveal delay={0.4} className="mt-14">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
              <span>React 19</span>
              <span className="hidden sm:inline">·</span>
              <span>Tailwind v4</span>
              <span className="hidden sm:inline">·</span>
              <span>Motion</span>
              <span className="hidden sm:inline">·</span>
              <span>Zero backend</span>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

export default HeroAurora;
