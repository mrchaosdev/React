import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export type PricingTableProps = {
  title?: string;
  plans?: { name: string; price: string }[];
  /** `values` follows the order of `plans`. */
  rows?: { feature: string; values: string[] }[];
  onSelect?: (plan: string) => void;
};

const PLANS = [{ name: "NIGHT", price: "$0" }, { name: "DAY", price: "$35" }, { name: "ALWAYS", price: "$120" }];
const ROWS = [
  { feature: "Jobs in the queue", values: ["10", "500", "no limit"] },
  { feature: "When they run", values: ["after 22:00", "any time", "any time"] },
  { feature: "Longest job", values: ["20 min", "6 hours", "3 days"] },
  { feature: "People", values: ["1", "8", "no limit"] },
  { feature: "Logs kept for", values: ["1 day", "30 days", "2 years"] },
  { feature: "A person answers", values: ["-", "next day", "in 1 hour"] },
];
const HOLES = "radial-gradient(circle at 50% 50%, #59806a 0 .42rem, transparent .46rem)";

/** A comparison table printed on green-bar computer paper. On a phone it prints one plan at a time. */
export function PricingTable({ title = "PRICE LIST FOR THE BIG COMPUTER", plans = PLANS, rows = ROWS, onSelect }: PricingTableProps) {
  const id = useId();
  const [at, setAt] = useState(1);
  const column = (index: number) => cn("px-2 sm:px-4", index !== at && "max-md:hidden", index === at && "md:bg-[#17301f] md:text-[#d9f7d3]");
  return (
    <section className="flex min-h-[45rem] items-center bg-[#59806a] font-[VT323,monospace] text-[#17301f] sm:px-6">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=VT323&display=swap" precedence="default" />
      <div className="relative mx-auto w-full max-w-6xl bg-[#f7fbf4] px-9 py-9 shadow-[0_24px_40px_-18px_rgb(0_0_0/.5)] sm:px-16">
        {["left-0", "right-0"].map((side) => <span key={side} aria-hidden className={cn("absolute inset-y-0 w-7 border-dashed border-[#9db8a3] sm:w-11", side, side === "left-0" ? "border-r-2" : "border-l-2")} style={{ backgroundImage: HOLES, backgroundSize: "100% 2.25rem" }} />)}
        <fieldset className="mb-6 flex gap-5 text-2xl md:hidden">
          <legend className="sr-only">Plan to print</legend>
          {plans.map((plan, index) => <label key={plan.name} className="cursor-pointer px-1 has-checked:bg-[#17301f] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2"><input type="radio" name={id} className="sr-only" checked={index === at} onChange={() => setAt(index)} />{plan.name}</label>)}
        </fieldset>
        <table className="w-full table-fixed border-collapse text-left text-2xl leading-none sm:text-3xl">
          <caption className="pb-7 text-left text-3xl leading-none sm:text-5xl">{title}</caption>
          <thead>
            <tr>
              <td className="w-1/2 md:w-[34%]" />
              {plans.map((plan, index) => (
                <th key={plan.name} scope="col" className={cn("pt-4 pb-5 font-normal", column(index))}>
                  {plan.name}
                  <span className="mt-1 block text-6xl leading-[0.9] sm:text-7xl">{plan.price}</span>
                  <span className="block text-2xl">a month</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.feature} className={index % 2 ? undefined : "bg-[#cfe8cf]"}>
                <th scope="row" className="h-14 pr-2 pl-2 font-normal">{row.feature}</th>
                {plans.map((plan, i) => <td key={plan.name} className={column(i)}>{row.values[i]}</td>)}
              </tr>
            ))}
            <tr>
              <td className="py-4 pl-2 max-md:hidden">Pick one with the keys</td>
              {plans.map((plan, i) => (
                <td key={plan.name} colSpan={i === at ? undefined : 1} className={cn("py-4", column(i))}>
                  <button type="button" onFocus={() => setAt(i)} onPointerEnter={(event) => event.pointerType === "mouse" && setAt(i)} onClick={() => onSelect?.(plan.name)} className="min-h-11 whitespace-nowrap underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-current">&gt; RUN {plan.name}</button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default PricingTable;
