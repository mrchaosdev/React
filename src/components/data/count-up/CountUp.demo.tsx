import { CountUp } from "./CountUp";

const STATS = [
  { label: "Components", to: 128, suffix: "+" },
  { label: "Bundle", to: 42.6, suffix: " kB", decimals: 1 },
  { label: "Uptime", to: 99.98, suffix: "%", decimals: 2 },
];

export default function CountUpDemo() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-3">
      {STATS.map((stat) => (
        <div
          key={stat.label}
          className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-5 text-center"
        >
          <CountUp
            to={stat.to}
            suffix={stat.suffix}
            decimals={stat.decimals ?? 0}
            className="text-3xl font-semibold tracking-tight"
          />
          <p className="mt-1 text-xs text-[var(--muted)]">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
