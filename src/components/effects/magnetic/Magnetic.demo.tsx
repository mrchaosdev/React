import { Magnetic } from "./Magnetic";
import { Button } from "@/components/ui/button/Button";

export default function MagneticDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <Magnetic>
        <Button variant="primary" size="lg">
          Pull me
        </Button>
      </Magnetic>
      <Magnetic strength={0.6} padding={40}>
        <div className="grid size-16 place-items-center rounded-full border border-[var(--border-strong)] font-mono text-xs">
          0.6
        </div>
      </Magnetic>
    </div>
  );
}
