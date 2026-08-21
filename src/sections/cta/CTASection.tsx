import { ArrowRight } from "lucide-react";
import { SpotlightBackground } from "@/components/backgrounds/spotlight-background/SpotlightBackground";
import { Meteors } from "@/components/effects/meteors/Meteors";
import { Magnetic } from "@/components/effects/magnetic/Magnetic";
import { Shine } from "@/components/effects/shine/Shine";
import { GradientText } from "@/components/text/gradient-text/GradientText";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

export type CTASectionProps = {
  title?: string;
  highlight?: string;
  description?: string;
  cta?: string;
};

export function CTASection({
  title = "Stop rebuilding the same",
  highlight = "hero section",
  description = "Copy the component, keep the props, change the colours. That is the whole workflow.",
  cta = "Start building",
}: CTASectionProps) {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center sm:px-16 sm:py-24">
            <SpotlightBackground intensity={0.32} />
            <Meteors count={12} />

            <h2 className="relative text-3xl font-bold tracking-tight text-balance sm:text-5xl">
              {title} <GradientText>{highlight}</GradientText>
            </h2>
            <p className="relative mx-auto mt-5 max-w-lg text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {description}
            </p>

            <div className="relative mt-10 flex justify-center">
              <Magnetic>
                <Shine className="rounded-[var(--radius-sm)]">
                  <Button size="lg" variant="primary">
                    {cta}
                    <ArrowRight />
                  </Button>
                </Shine>
              </Magnetic>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default CTASection;
