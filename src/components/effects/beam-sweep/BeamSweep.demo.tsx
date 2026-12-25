import { BeamSweep } from "./BeamSweep";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function BeamSweepDemo() {
  return (
    <BeamSweep className="w-full max-w-xl">
      <img src={photo("camera")} alt="An old film camera on piano keys" className="aspect-[8/5] w-full object-cover object-[70%_50%]" />
    </BeamSweep>
  );
}
