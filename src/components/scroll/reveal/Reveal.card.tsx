import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { Reveal } from "./Reveal";

export default function RevealCard() {
  return (
    <AutoScroll>
      <div className="h-full overflow-y-auto">
        <div className="grid grid-cols-2 gap-4 px-6 pt-[170px] pb-[190px]">
          {(["left", "right", "up", "up"] as const).map((direction, i) => (
            <Reveal key={i} direction={direction} distance={48} blur={8} once={false}>
              <div className="grid h-28 place-items-center rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-3)] text-lg font-semibold">
                {direction}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </AutoScroll>
  );
}
