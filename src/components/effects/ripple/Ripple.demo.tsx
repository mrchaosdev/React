import { Ripple } from "./Ripple";

/** Press anywhere on the water. */
export default function RippleDemo() {
  return (
    <Ripple variant="rings" color="rgb(255 255 255 / .95)" duration={2600} auto={1300} className="w-full max-w-xl cursor-pointer rounded-[20px]">
      <img src={`${import.meta.env.BASE_URL}images/photos/red-boat.webp`} alt="A small red boat on green water, seen from above" draggable={false} className="aspect-[8/5] w-full object-cover" />
    </Ripple>
  );
}
