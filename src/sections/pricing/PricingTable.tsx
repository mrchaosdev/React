import { useId, useState } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

export type PricingTableProps = {
  title?: string;
  description?: string;
  plans?: { name: string; price: string; cta: string }[];
  /** `values` follows the order of `plans`: true, false, or a short string. */
  rows?: { feature: string; values: (boolean | string)[] }[];
  onSelect?: (plan: string) => void;
};

const PLANS = [
  { name: "Free", price: "$0", cta: "Start free" },
  { name: "Team", price: "$00", cta: "Choose Team" },
  { name: "Business", price: "$000", cta: "Choose Business" },
];

const ROWS = [
  { feature: "Projects", values: ["1", "10", "Unlimited"] },
  { feature: "Seats", values: ["1", "5", "25"] },
  { feature: "Source access", values: [true, true, true] },
  { feature: "Private registry", values: [false, true, true] },
  { feature: "Design tokens export", values: [false, true, true] },
  { feature: "Single sign-on", values: [false, false, true] },
  { feature: "Support", values: ["Community", "Email", "Priority"] },
];

function Value({ value }: { value: boolean | string | undefined }) {
  if (typeof value === "string") return <span className="break-words">{value}</span>;
  const Icon = value ? Check : Minus;
  return (
    <>
      <Icon aria-hidden className={cn("inline size-4", value ? "text-[var(--primary)]" : "text-[var(--muted)]")} />
      <span className="sr-only">{value ? "Included" : "Not included"}</span>
    </>
  );
}

/** Feature comparison. On narrow screens a picker shows one plan column at a time. */
export function PricingTable({
  title = "Compare the plans",
  description = "Placeholder plans and prices. Replace them with yours.",
  plans = PLANS,
  rows = ROWS,
  onSelect,
}: PricingTableProps) {
  const id = useId();
  const [selected, setSelected] = useState(Math.min(1, plans.length - 1));
  const column = (index: number) => cn(index !== selected && "max-md:hidden");

  return (
    <section className="w-full py-10 md:py-16">
      <Container>
        <h2 className="font-display text-4xl font-bold tracking-tight text-balance break-words sm:text-5xl">{title}</h2>
        <p className="mt-3 max-w-xl text-[var(--muted)]">{description}</p>

        <fieldset className="mt-8 md:hidden">
          <legend className="sr-only">Plan to show</legend>
          <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-[var(--radius-md)] border border-[var(--border)] p-1">
            {plans.map((plan, index) => (
              <label
                key={plan.name}
                className="min-w-0 cursor-pointer truncate rounded-[var(--radius-sm)] px-2 py-2 text-center text-sm text-[var(--muted)] has-checked:bg-[var(--surface-3)] has-checked:text-[var(--foreground)] has-focus-visible:outline-2 has-focus-visible:outline-[var(--ring)]"
              >
                <input
                  type="radio"
                  name={id}
                  checked={index === selected}
                  onChange={() => setSelected(index)}
                  className="sr-only"
                />
                {plan.name}
              </label>
            ))}
          </div>
        </fieldset>

        <table className="mt-6 w-full table-fixed border-collapse text-left text-sm md:mt-12">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr>
              <td className="w-1/2 md:w-[40%]" />
              {plans.map((plan, index) => (
                <th key={plan.name} scope="col" className={cn("px-3 pb-5 align-bottom font-normal md:px-4", column(index))}>
                  <span className="block font-medium break-words">{plan.name}</span>
                  <span className="mt-1 block font-display text-4xl font-bold tabular-nums">{plan.price}</span>
                  <Button
                    size="sm"
                    variant={index === 1 ? "primary" : "outline"}
                    className="mt-4 h-auto min-h-8 w-full max-w-56 py-1.5 whitespace-normal"
                    onClick={() => onSelect?.(plan.name)}
                  >
                    {plan.cta}
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature} className="border-t border-[var(--border)] hover:bg-[var(--surface)]">
                <th scope="row" className="py-4 pr-3 font-normal break-words">
                  {row.feature}
                </th>
                {plans.map((plan, index) => (
                  <td key={plan.name} className={cn("px-3 py-4 text-right md:px-4 md:text-left", column(index))}>
                    <Value value={row.values[index]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Container>
    </section>
  );
}

export default PricingTable;
