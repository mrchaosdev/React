import { OrbitalGlow } from "./OrbitalGlow";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function OrbitalGlowDemo() {
  return (
    <OrbitalGlow className="grid aspect-[8/5] w-full max-w-xl place-items-center overflow-hidden bg-[#0c0b0d]" contentClassName="w-[38%]">
      <img src={photo("coffee-red")} alt="A cup of coffee on a red table" className="aspect-square w-full rounded-full object-cover" />
    </OrbitalGlow>
  );
}
