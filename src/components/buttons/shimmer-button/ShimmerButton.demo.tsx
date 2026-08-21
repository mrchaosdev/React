import { ShimmerButton } from "./ShimmerButton";

export default function ShimmerButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ShimmerButton>Get started</ShimmerButton>
      <ShimmerButton
        color="var(--accent)"
        secondaryColor="var(--primary)"
        speed={1.6}
      >
        Faster lap
      </ShimmerButton>
    </div>
  );
}
