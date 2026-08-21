import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "./Button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        Primary <ArrowRight />
      </Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="gradient">
        <Sparkles /> Gradient
      </Button>
      <Button variant="glow">Glow</Button>
      <Button size="sm" variant="outline">
        Small
      </Button>
    </div>
  );
}
