import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Tilt } from "@/components/effects/tilt/Tilt";
import { BorderBeam } from "@/components/effects/border-beam/BorderBeam";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Button } from "@/components/ui/button/Button";
import { Badge } from "@/components/ui/badge/Badge";
import { Section } from "@/components/ui/section/Section";

export type Plan = {
  name: string;
  monthly: number;
  description: string;
  features: string[];
  featured?: boolean;
};

const DEFAULT_PLANS: Plan[] = [
  {
    name: "Solo",
    monthly: 0,
    description: "Everything in the open library, forever.",
    features: ["All components", "All sections", "MIT-style usage", "Source viewer"],
  },
  {
    name: "Studio",
    monthly: 24,
    description: "For teams shipping client work every week.",
    features: [
      "Everything in Solo",
      "Premium templates",
      "Figma tokens",
      "Private registry",
      "Priority updates",
    ],
    featured: true,
  },
  {
    name: "Agency",
    monthly: 79,
    description: "Unlimited seats and white-label rights.",
    features: [
      "Everything in Studio",
      "Unlimited seats",
      "White label",
      "Custom effects on request",
    ],
  },
];

export function PricingSection({ plans = DEFAULT_PLANS }: { plans?: Plan[] }) {
  const [yearly, setYearly] = useState(false);

  return (
    <Section
      id="pricing"
      align="center"
      eyebrow="Pricing"
      title="Pay for time saved, not for pixels"
      description="The library is free. The premium tiers exist for the parts that take the longest."
    >
      <div className="mb-10 flex items-center justify-center gap-3">
        <span
          className={cn(
            "text-sm transition-colors",
            yearly ? "text-[var(--muted)]" : "text-[var(--foreground)]",
          )}
        >
          Monthly
        </span>
        <button
          role="switch"
          aria-checked={yearly}
          aria-label="Bill yearly"
          onClick={() => setYearly((value) => !value)}
          className={cn(
            "relative h-6 w-11 rounded-full border transition-colors",
            yearly
              ? "border-[var(--primary)] bg-[color-mix(in_oklab,var(--primary)_30%,transparent)]"
              : "border-[var(--border-strong)] bg-[var(--surface-3)]",
          )}
        >
          <span
            className={cn(
              "absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-[var(--foreground)] transition-[left] duration-300",
              yearly ? "left-6" : "left-1",
            )}
          />
        </button>
        <span
          className={cn(
            "text-sm transition-colors",
            yearly ? "text-[var(--foreground)]" : "text-[var(--muted)]",
          )}
        >
          Yearly
        </span>
        <Badge variant="primary">2 months free</Badge>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        {plans.map((plan, index) => {
          const price = yearly ? Math.round(plan.monthly * 10) : plan.monthly;
          return (
            <Reveal key={plan.name} delay={index * 0.08}>
              <Tilt max={plan.featured ? 8 : 5} glare={false} className="h-full">
                <div
                  className={cn(
                    "relative h-full overflow-hidden rounded-[var(--radius-lg)] border p-7",
                    plan.featured
                      ? "border-[var(--border-strong)] bg-[var(--surface-2)]"
                      : "border-[var(--border)] bg-[var(--surface)]",
                  )}
                >
                  {plan.featured ? <BorderBeam duration={7} size={26} /> : null}

                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold tracking-tight">
                      {plan.name}
                    </h3>
                    {plan.featured ? (
                      <Badge variant="primary">Most picked</Badge>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight tabular-nums">
                      ${price}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      /{yearly ? "year" : "month"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {plan.description}
                  </p>

                  <Button
                    variant={plan.featured ? "primary" : "outline"}
                    className="mt-6 w-full"
                  >
                    {plan.monthly === 0 ? "Start free" : "Choose " + plan.name}
                  </Button>

                  <ul className="mt-7 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-[var(--primary)]" />
                        <span className="text-[var(--muted)]">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

export default PricingSection;
