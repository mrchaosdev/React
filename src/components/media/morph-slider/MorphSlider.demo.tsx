import { MorphSlider } from "./MorphSlider";

export default function MorphSliderDemo() {
  return (
    <div className="h-96 w-full max-w-2xl">
      <MorphSlider transition="melt" autoplay autoplayDelay={2.5} />
    </div>
  );
}
