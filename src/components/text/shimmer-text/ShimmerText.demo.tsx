import { ShimmerText } from "./ShimmerText";

export default function ShimmerTextDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <ShimmerText className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Loading the good part
      </ShimmerText>
      <ShimmerText
        shineColor="var(--primary)"
        speed={1.6}
        className="font-mono text-xs tracking-[0.25em] uppercase"
      >
        accent shine
      </ShimmerText>
    </div>
  );
}
