import { Unscaled } from "@/components/site/gallery/Unscaled";
import Demo from "./MorphSlider.demo";

export default function MorphSliderCard() {
  return (
    <Unscaled>
      <div className="absolute inset-0 [&>*]:!m-0 [&>*]:!h-full [&>*]:!max-w-none [&>*>*]:!h-full">
        <Demo />
      </div>
    </Unscaled>
  );
}
