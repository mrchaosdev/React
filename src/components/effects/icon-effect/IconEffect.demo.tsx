import { useState } from "react";
import {
  ArrowRight,
  Bell,
  Globe,
  Heart,
  Lightbulb,
  RefreshCw,
  Rocket,
  Star,
} from "lucide-react";
import { IconEffect, type IconEffectKind } from "./IconEffect";

const EFFECTS: Array<{ effect: IconEffectKind; Icon: typeof Bell; colour: string }> = [
  { effect: "wiggle", Icon: Bell, colour: "#fbdd74" },
  { effect: "spin", Icon: RefreshCw, colour: "#4fc4cf" },
  { effect: "pulse", Icon: Heart, colour: "#ff8a7a" },
  { effect: "bounce", Icon: Rocket, colour: "#fffffe" },
  { effect: "flip", Icon: Star, colour: "#b98af5" },
  { effect: "glow", Icon: Lightbulb, colour: "#2b2b2b" },
  { effect: "nudge", Icon: ArrowRight, colour: "#8fd694" },
  { effect: "orbit", Icon: Globe, colour: "#fbdd74" },
];

/** Everything moves here so the effects can be compared. Switch it off and each icon waits for its button. */
export default function IconEffectDemo() {
  const [always, setAlways] = useState(true);

  return (
    <div className="w-full max-w-xl">
      <div className="grid grid-cols-4 overflow-hidden rounded-[20px]">
        {EFFECTS.map(({ effect, Icon, colour }) => (
          <button key={effect} type="button" className="grid justify-items-center gap-3 pt-7 pb-4 text-sm font-semibold sm:text-base" style={{ background: colour, color: effect === "glow" ? "#fbdd74" : "#1a1a1a" }}>
            <IconEffect effect={effect} trigger={always ? "always" : "hover"} speed={effect === "spin" || effect === "orbit" ? 2.4 : 1.1}>
              <Icon className="size-9 sm:size-12" strokeWidth={2.2} aria-hidden />
            </IconEffect>
            {effect}
          </button>
        ))}
      </div>
      <label className="mt-4 flex w-fit cursor-pointer items-center gap-2.5">
        <input type="checkbox" checked={!always} onChange={(event) => setAlways(!event.target.checked)} className="size-4 accent-[var(--primary)]" />
        Only move on hover
      </label>
    </div>
  );
}
