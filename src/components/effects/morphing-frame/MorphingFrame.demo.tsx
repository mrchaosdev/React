import { MorphingFrame } from "./MorphingFrame";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function MorphingFrameDemo() {
  return (
    <MorphingFrame className="w-full max-w-[22rem]">
      <img src={photo("cliff-village")} alt="A village built down a cliff to the sea" className="aspect-[6/5] w-full object-cover" />
    </MorphingFrame>
  );
}
