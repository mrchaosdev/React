import { Ripple } from "./Ripple";
import { Button } from "@/components/ui/button/Button";

export default function RippleDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Ripple className="rounded-[var(--radius-sm)]">
        <Button size="lg">Click me</Button>
      </Ripple>
      <Ripple
        color="color-mix(in oklab, var(--primary) 45%, transparent)"
        className="rounded-[var(--radius-md)]"
      >
        <div className="grid h-24 w-48 place-items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] text-xs text-[var(--muted)]">
          tinted ripple
        </div>
      </Ripple>
    </div>
  );
}
