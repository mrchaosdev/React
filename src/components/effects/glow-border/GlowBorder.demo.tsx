import { GlowBorder } from "./GlowBorder";

/** The colours are taken from the picture, like the light behind a television. */
export default function GlowBorderDemo() {
  return (
    <GlowBorder color="#ff8f6b" secondaryColor="#5f6fd0" width={3} radius={20} blur={44} intensity={1} speed={9} className="w-[82%] max-w-lg">
      <img src={`${import.meta.env.BASE_URL}images/photos/dawn-sea.webp`} alt="Pink sky over a misty sea" className="aspect-[16/10] w-full object-cover" />
    </GlowBorder>
  );
}
