import { NeonRings } from "./NeonRings";

export default function NeonRingsDemo() {
  return (
    <NeonRings className="grid aspect-[8/5] w-full max-w-xl place-items-center bg-[#0c0b0d]">
      <p className="text-5xl font-bold tracking-tight text-white [text-shadow:0_0_18px_var(--primary)]">Open</p>
    </NeonRings>
  );
}
