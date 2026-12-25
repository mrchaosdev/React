import { useRef } from "react";
import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { ScrollProgress } from "./ScrollProgress";

export default function ScrollProgressCard() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <AutoScroll>
      <div ref={ref} className="relative h-full overflow-y-auto">
        <ScrollProgress target={ref} height={8} />
        <div className="space-y-5 px-10 py-10" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <div
              key={i}
              className="h-3 rounded-full bg-[var(--surface-3)]"
              style={{ width: `${[92, 78, 85, 60][i % 4]}%` }}
            />
          ))}
        </div>
      </div>
    </AutoScroll>
  );
}
