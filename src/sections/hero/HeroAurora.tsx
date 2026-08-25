import { ArrowRight, Component, Github, Layers3, Sparkles, Zap } from "lucide-react";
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
  const stats = [
    { icon: Component, label: "Components", value: "75+" },
    { icon: Zap, label: "Animation engines", value: "CSS / Motion / GSAP" },
    { icon: Layers3, label: "Composable layers", value: "Effect → Section" },
  ];

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-18 sm:pt-36 sm:pb-28">
      <Aurora intensity={0.65} speed={18} />
      <GridBackground size={56} color="color-mix(in oklab, var(--foreground) 7%, transparent)" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklab,var(--primary)_30%,transparent),transparent_62%)]" />
      <div className="pointer-events-none absolute inset-x-6 bottom-8 h-px bg-[linear-gradient(90deg,transparent,var(--border-strong),transparent)]" />

      <Container className="relative">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_380px]">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <Reveal direction="down" distance={12}>
              <Badge variant="primary" dot pulse className="mb-6 border border-[color-mix(in_oklab,var(--primary)_28%,transparent)] bg-[color-mix(in_oklab,var(--primary)_14%,transparent)] px-3 py-1.5 shadow-[0_0_32px_-18px_var(--primary)] backdrop-blur">
                <Sparkles className="size-3" />
                {eyebrow}
              </Badge>
            </Reveal>

            <h1 className="max-w-5xl text-5xl leading-[0.96] font-black tracking-[-0.065em] text-balance sm:text-7xl lg:text-8xl">
              <SplitText text={title} by="char" stagger={0.025} />{" "}
              <GradientText>
                <SplitText text={highlight} by="char" stagger={0.025} delay={0.3} />
              </GradientText>
            </h1>

            <BlurText
              text={description}
              className="mt-7 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-xl"
            />

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Magnetic>
                <Button size="lg" variant="gradient" className="h-13 rounded-full px-7 shadow-[0_20px_60px_-26px_var(--primary)]">
                  {primaryCta}
                  <ArrowRight />
                </Button>
              </Magnetic>
              <Magnetic strength={0.25}>
                <Button size="lg" variant="outline" className="h-13 rounded-full bg-[color-mix(in_oklab,var(--surface)_58%,transparent)] px-7 backdrop-blur-xl">
                  <Github />
                  {secondaryCta}
                </Button>
              </Magnetic>
            </div>
          </div>

          <Reveal delay={0.18} direction="left" className="hidden lg:block">
            <div className="relative rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--surface)_78%,transparent),color-mix(in_oklab,var(--surface-2)_72%,transparent))] p-3 shadow-[var(--shadow-md)] backdrop-blur-2xl">
              <div className="absolute -inset-px rounded-[var(--radius-xl)] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--primary)_38%,transparent),transparent_38%,color-mix(in_oklab,var(--secondary)_28%,transparent))] opacity-70 blur-xl" />
              <div className="relative overflow-hidden rounded-[calc(var(--radius-xl)-8px)] border border-[var(--border)] bg-[var(--background)]">
                <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
                  <span className="size-2.5 rounded-full bg-red-400" />
                  <span className="size-2.5 rounded-full bg-amber-300" />
                  <span className="size-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-auto font-mono text-[10px] text-[var(--muted)]">registry.preview</span>
                </div>
                <div className="space-y-3 p-4">
                  {stats.map((item) => (
                    <div key={item.label} className="group rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--primary)]">
                      <div className="flex items-center justify-between gap-4">
                        <div className="grid size-10 place-items-center rounded-full bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] text-[var(--primary)]">
                          <item.icon className="size-4" />
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold tracking-tight">{item.value}</p>
                          <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[var(--muted)] uppercase">{item.label}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

export default HeroAurora;
