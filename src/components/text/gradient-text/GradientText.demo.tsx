import { GradientText } from "./GradientText";

export default function GradientTextDemo() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <GradientText className="text-4xl font-bold tracking-tight sm:text-5xl">
        Chaos in colour
      </GradientText>
      <GradientText
        colors={["#22d3ee", "#a855f7", "#f43f5e"]}
        speed={3}
        className="font-mono text-sm tracking-[0.2em] uppercase"
      >
        custom stops, faster pan
      </GradientText>
      <GradientText animate={false} className="text-sm font-medium">
        static variant
      </GradientText>
    </div>
  );
}
