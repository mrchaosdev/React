import { useRef } from "react";
import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { ScrollRevealText } from "./ScrollRevealText";

export default function ScrollRevealTextCard() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <AutoScroll>
      <div ref={ref} className="relative h-full overflow-y-auto px-10">
        <div className="h-[200px]" />
        <ScrollRevealText
          text="Every word wakes up as it passes the reading line, then stays lit."
          className="text-4xl leading-snug font-semibold tracking-tight"
          container={ref}
        />
        <div className="h-[150px]" />
      </div>
    </AutoScroll>
  );
}
