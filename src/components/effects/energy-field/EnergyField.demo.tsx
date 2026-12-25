import { Zap } from "lucide-react";
import { EnergyField } from "./EnergyField";

export default function EnergyFieldDemo() {
  return (
    <div className="grid w-full max-w-xl place-items-center p-10">
      <EnergyField className="w-full max-w-sm bg-[var(--background)]">
        <div className="flex items-end justify-between p-8">
          <div>
            <p className="text-7xl leading-none font-bold tracking-tighter tabular-nums">84%</p>
            <p className="mt-3 text-lg text-[var(--muted)]">Full in 12 minutes</p>
          </div>
          <Zap aria-hidden className="size-14 fill-[var(--primary)] text-[var(--primary)]" />
        </div>
      </EnergyField>
    </div>
  );
}
