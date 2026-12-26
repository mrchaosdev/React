import { Spotlight } from "./Spotlight";

/** A torch over a camera taken to pieces. */
export default function SpotlightDemo() {
  return (
    <Spotlight reveal={0.93} size={300} border={false} className="w-full max-w-xl cursor-none rounded-[20px] border-0">
      <img src={`${import.meta.env.BASE_URL}images/photos/camera-parts.webp`} alt="Every part of a small camera laid out on white paper" draggable={false} className="aspect-[8/5] w-full object-cover" />
    </Spotlight>
  );
}
