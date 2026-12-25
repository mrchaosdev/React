import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { ArrowRight } from "lucide-react";
import { Aurora } from "@/components/backgrounds/aurora/Aurora";
import { SplitText } from "@/components/text/split-text/SplitText";
import { BlurText } from "@/components/text/blur-text/BlurText";
import { Magnetic } from "@/components/effects/magnetic/Magnetic";
import { buttonVariants } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

export type HeroAuroraProps = {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
  primaryCta?: string;
  primaryHref?: string;
  secondaryCta?: string;
  secondaryHref?: string;
  /** Optional facts under the buttons. Pass real values only. */
  stats?: { label: string; value: string }[];
};

/** Router link for in-app paths, plain anchor for everything else. */
function Cta({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link to={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

/**
 * Composition, not a monolith: Aurora + Grid + SplitText + BlurText + Magnetic.
 * Every piece is its own registry component.
 */
export function HeroAurora({
  eyebrow,
  title = "Build interfaces",
  highlight = "worth staring at",
  description = "A personal library of components, motion and experiments. Copy what you need, compose the rest.",
  primaryCta = "Explore components",
  primaryHref = "/components",
  secondaryCta = "See templates",
  secondaryHref = "/templates",
  stats,
}: HeroAuroraProps) {
  return (
    <section className="relative isolate overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16">
      <Aurora intensity={0.22} speed={18} />

      <Container className="relative">
        {eyebrow ? (
          <p className="mb-3 text-sm font-medium text-[var(--muted)]">{eyebrow}</p>
        ) : null}

        <h1 className="font-display max-w-5xl text-5xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-7xl lg:text-8xl">
          <SplitText text={title} stagger={0.018} />{" "}
          <SplitText text={highlight} stagger={0.018} delay={0.2} />
        </h1>

        <BlurText
          text={description}
          className="mt-6 block max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-xl"
        />

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Magnetic>
            <Cta
              href={primaryHref}
              className={cn(buttonVariants({ size: "lg" }), "text-on-primary shadow-none")}
            >
              {primaryCta}
              <ArrowRight aria-hidden />
            </Cta>
          </Magnetic>
          <Cta href={secondaryHref} className={buttonVariants({ variant: "outline", size: "lg" })}>
            {secondaryCta}
          </Cta>
        </div>

        {stats?.length ? (
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {stats.map((item) => (
              <div key={item.label} className="flex flex-col-reverse">
                <dt className="text-sm text-[var(--muted)]">{item.label}</dt>
                <dd className="font-display text-2xl font-bold tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Container>
    </section>
  );
}

export default HeroAurora;
