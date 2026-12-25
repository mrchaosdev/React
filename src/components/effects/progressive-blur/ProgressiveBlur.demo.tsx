import { ProgressiveBlur } from "./ProgressiveBlur";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function ProgressiveBlurDemo() {
  return (
    <div className="relative aspect-[8/5] w-full max-w-xl overflow-hidden text-white">
      <img src={photo("lighthouse")} alt="A lighthouse above the sea" className="size-full object-cover" />
      <ProgressiveBlur side="bottom" height={170} />
      <p className="absolute bottom-6 left-7 z-20 text-3xl font-semibold [text-shadow:0_1px_12px_rgb(0_0_0/.6)]">The path closes at high tide</p>
    </div>
  );
}
