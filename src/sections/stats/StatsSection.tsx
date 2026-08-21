import { CountUp } from "@/components/data/count-up/CountUp";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { GlowBorder } from "@/components/effects/glow-border/GlowBorder";
import { Container } from "@/components/ui/container/Container";

export type StatsSectionProps = {
  stats?: { label: string; value: number; suffix?: string; decimals?: number }[];
};

const DEFAULT_STATS = [
  { label: "Components", value: 128, suffix: "+" },
  { label: "Effects shipped", value: 64, suffix: "" },
  { label: "Avg. bundle per effect", value: 2.4, suffix: " kB", decimals: 1 },
  { label: "Runtime deps", value: 3, suffix: "" },
];

export function StatsSection({ stats = DEFAULT_STATS }: StatsSectionProps) {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <GlowBorder intensity={0.35} radius={24}>
          <div className="grid divide-y divide-[var(--border)] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 0.08}>
                <div className="px-6 py-10 text-center">
                  <CountUp
                    to={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals ?? 0}
                    className="bg-[linear-gradient(180deg,var(--foreground),color-mix(in_oklab,var(--foreground)_45%,transparent))] bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl"
                  />
                  <p className="mt-2 text-xs tracking-wide text-[var(--muted)]">
                    {stat.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </GlowBorder>
      </Container>
    </section>
  );
}

export default StatsSection;
