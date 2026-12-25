import { Unscaled } from "@/components/site/gallery/Unscaled";
import { Particles } from "./Particles";

export default function ParticlesCard() {
  return (
    <Unscaled>
      <Particles count={70} connect size={[1, 2]} opacity={0.9} connectDistance={70} />
    </Unscaled>
  );
}
