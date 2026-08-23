import { DepthCarousel } from "./DepthCarousel";

export default function DepthCarouselDemo() {
  return (
    <div className="h-[420px] w-full max-w-2xl">
      <DepthCarousel autoplay autoplayDelay={2600} />
    </div>
  );
}
