import { ScanlineOverlay } from "./ScanlineOverlay";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function ScanlineOverlayDemo() {
  return (
    <ScanlineOverlay className="w-full max-w-xl rounded-[2rem]">
      <img src={photo("times-square")} alt="A crowded city square at night" className="aspect-[8/5] w-full object-cover" />
      <p className="absolute top-6 right-8 font-mono text-3xl font-bold text-white">CH 03</p>
    </ScanlineOverlay>
  );
}
