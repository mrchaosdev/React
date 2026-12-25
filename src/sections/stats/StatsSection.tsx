import { CountUp } from "@/components/data/count-up/CountUp";
import { Container } from "@/components/ui/container/Container";

export type StatsSectionProps = {
  stats?: { label: string; value: number; suffix?: string; decimals?: number }[];
};

const DEFAULT_STATS = [
  { label: "Placeholder: your headline figure", value: 1234 },
  { label: "Placeholder: second figure", value: 56 },
  { label: "Placeholder: third figure", value: 78, suffix: "%" },
  { label: "Placeholder: fourth figure", value: 9.1, decimals: 1 },
];

/** A ruled ledger of numbers: one large lead figure, the rest as rows. */
export function StatsSection({ stats = DEFAULT_STATS }: StatsSectionProps) {
  const [lead, ...rest] = stats;
  if (!lead) return null;

  return (
    <section className="w-full py-10 md:py-16">
      <Container className="grid gap-10 md:grid-cols-2 md:items-end md:gap-16">
        <div className="min-w-0">
          <CountUp
            to={lead.value}
            suffix={lead.suffix}
            decimals={lead.decimals ?? 0}
            className="font-display text-8xl leading-none font-extrabold tracking-tight tabular-nums sm:text-9xl"
          />
          <p className="mt-3 text-lg break-words text-[var(--muted)]">{lead.label}</p>
        </div>
        <dl className="border-t border-[var(--border)]">
          {rest.map((stat) => (
            <div key={stat.label} className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] py-4">
              <dt className="min-w-0 break-words text-[var(--muted)]">{stat.label}</dt>
              <dd className="font-display text-3xl font-bold tabular-nums">
                <CountUp to={stat.value} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

export default StatsSection;
