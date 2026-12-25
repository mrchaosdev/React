import { Unscaled } from "@/components/site/gallery/Unscaled";
import { Starfield } from "./Starfield";

export default function StarfieldCard() {
  return (
    <Unscaled>
      {/* Space stays black in both themes, as in the demo. */}
      <div className="absolute inset-0 bg-black">
        <Starfield count={320} speed={1.4} />
      </div>
    </Unscaled>
  );
}
