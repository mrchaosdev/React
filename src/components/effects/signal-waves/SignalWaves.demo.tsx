import { SignalWaves } from "./SignalWaves";

export default function SignalWavesDemo() {
  return (
    <SignalWaves origin={["50%", "100%"]} className="grid aspect-[8/5] w-full max-w-xl place-items-start justify-items-center bg-[var(--background)] pt-12">
      <p className="rounded-full bg-[var(--foreground)] px-7 py-3 text-2xl font-semibold text-[var(--background)]">Hold your card here</p>
    </SignalWaves>
  );
}
