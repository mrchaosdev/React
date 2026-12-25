import { useRef } from "react";
import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { ScrollHighlight } from "./ScrollHighlight";

export default function ScrollHighlightCard() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <AutoScroll>
      <div ref={ref} className="relative h-full overflow-y-auto px-10">
        <div className="h-[170px]" />
        <ScrollHighlight
          container={ref}
          text="Interfaces should feel less like software and more like a place you want to stay."
          activeColor="var(--foreground)"
          mutedColor="var(--surface-3)"
          className="text-4xl leading-tight font-semibold tracking-tight"
        />
        <div className="h-[130px]" />
      </div>
    </AutoScroll>
  );
}
