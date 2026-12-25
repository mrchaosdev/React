import { GlassOrbit } from "./GlassOrbit";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function GlassOrbitDemo() {
  return (
    <GlassOrbit className="w-full max-w-xl">
      <img src={photo("coloured-street")} alt="A street of brightly painted houses" className="aspect-[8/5] w-full object-cover" />
    </GlassOrbit>
  );
}
