import { useRef } from "react";
import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { Unscaled } from "@/components/site/gallery/Unscaled";
import { DnaHelix } from "./DnaHelix";

export default function DnaHelixCard() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Unscaled>
      <AutoScroll>
        <div className="flex h-full justify-center gap-6 overflow-hidden px-8">
          <div ref={ref} className="flex-1 overflow-y-auto">
            <div className="space-y-4 py-8" aria-hidden>
              {Array.from({ length: 20 }, (_, i) => (
                <div
                  key={i}
                  className="h-2 rounded-full bg-[var(--surface-3)]"
                  style={{ width: `${[92, 78, 85, 60][i % 4]}%` }}
                />
              ))}
            </div>
          </div>
          <DnaHelix container={ref} className="shrink-0" />
        </div>
      </AutoScroll>
    </Unscaled>
  );
}
