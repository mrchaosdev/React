import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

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

export function PricingSection({
  plans = DEFAULT_PLANS,
  onSelect,
}: {
  plans?: Plan[];
  onSelect?: (plan: string) => void;
}) {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="w-full py-10 md:py-16">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">Pricing</h2>
            <p className="mt-3 max-w-md text-[var(--muted)]">Placeholder plans and prices. Replace them with yours.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              onClick={() => setYearly((value) => !value)}
              className="flex items-center gap-3 py-1"
            >
              <span
                aria-hidden
                className={cn(
                  "relative h-6 w-11 rounded-full border transition-colors",
                  yearly ? "border-[var(--primary)] bg-[var(--primary)]" : "border-[var(--border-strong)] bg-[var(--surface-3)]",
                )}
              >
                <span
                  className={cn(
                    "absolute top-[3px] left-[3px] size-4 rounded-full bg-[var(--foreground)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)]",
                    yearly && "translate-x-5",
                  )}
                />
              </span>
              Bill yearly
            </button>
            <span className="text-[var(--muted)]">2 months free</span>
          </div>
        </div>

        <div className="mt-10 grid border-t border-[var(--border-strong)] lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "relative flex min-w-0 flex-col p-6 lg:p-8",
                "border-b border-[var(--border)] lg:border-r lg:border-b-0 lg:last:border-r-0",
                plan.featured && "bg-[var(--surface)] shadow-[inset_0_4px_0_var(--primary)]",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold break-words">{plan.name}</h3>
                {plan.featured ? <span className="text-sm text-[var(--primary-text)]">Recommended</span> : null}
              </div>
              <p className="mt-5 flex flex-wrap items-baseline gap-1">
                <span className="font-display text-5xl font-bold tracking-tight tabular-nums">
                  ${yearly ? Math.round(plan.monthly * 10) : plan.monthly}
                </span>
                <span className="text-sm text-[var(--muted)]">/{yearly ? "year" : "month"}</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{plan.description}</p>
              <ul className="mt-6 mb-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--primary)]" />
                    <span className="min-w-0 break-words">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.featured ? "primary" : "outline"}
                className="mt-auto h-auto min-h-10 w-full py-2 whitespace-normal"
                onClick={() => onSelect?.(plan.name)}
              >
                {plan.monthly === 0 ? "Start free" : `Choose ${plan.name}`}
              </Button>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default PricingSection;
