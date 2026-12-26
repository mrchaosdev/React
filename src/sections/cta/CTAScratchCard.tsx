import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type CTAScratchCardProps = { title?: string; prize?: string; code?: string; note?: string };

/** A scratch card. Rub the silver off with a finger or mouse to find the offer, or press the button to skip that. */
export function CTAScratchCard({ title = "Everybody wins a little something", prize = "2nd pizza free", code = "SLICE-22", note = "Show the code at the till before Sunday. One card for each table." }: CTAScratchCardProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [won, setWon] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const node = canvas.current!;
    const pen = node.getContext("2d");
    if (!pen) return;
    node.width = 640;
    node.height = 360;
    pen.fillStyle = "#b9bdc6";
    pen.fillRect(0, 0, 640, 360);
    for (let i = 0; i < 1400; i++) {
      pen.fillStyle = i % 2 ? "#cfd3db" : "#a2a7b2";
      pen.fillRect((i * 197) % 640, (i * 89) % 360, 5, 2);
    }
    pen.fillStyle = "#6a6f7c";
    pen.font = "700 44px sans-serif";
    pen.textAlign = "center";
    pen.fillText("Scratch here", 320, 196);
    pen.globalCompositeOperation = "destination-out";
    pen.lineCap = "round";
    pen.lineWidth = 58;
    let from: { x: number; y: number } | null = null;
    const at = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      return { x: ((event.clientX - box.left) / box.width) * 640, y: ((event.clientY - box.top) / box.height) * 360 };
    };
    const rub = (event: PointerEvent) => {
      if (event.type === "pointerdown") {
        from = at(event);
        node.setPointerCapture(event.pointerId);
      }
      if (!from) return;
      const to = at(event);
      pen.beginPath();
      pen.moveTo(from.x, from.y);
      pen.lineTo(to.x + 0.1, to.y);
      pen.stroke();
      from = to;
    };
    const stop = () => {
      if (!from) return;
      from = null;
      const { data } = pen.getImageData(0, 0, 640, 360);
      let clear = 0;
      for (let i = 3; i < data.length; i += 160) if (data[i] < 40) clear++;
      if (clear / (data.length / 160) > 0.45) setWon(true);
    };
    node.addEventListener("pointerdown", rub);
    node.addEventListener("pointermove", rub);
    node.addEventListener("pointerup", stop);
    node.addEventListener("pointercancel", stop);
    return () => {
      node.removeEventListener("pointerdown", rub);
      node.removeEventListener("pointermove", rub);
      node.removeEventListener("pointerup", stop);
      node.removeEventListener("pointercancel", stop);
    };
  }, []);

  return (
    <section className="grid min-h-[45rem] place-items-center overflow-hidden bg-[repeating-conic-gradient(from_0deg_at_50%_50%,#12b5a6_0_10deg,#0fa395_10deg_20deg)] px-4 py-12 font-[Baloo_2,sans-serif] text-[#3b0a45]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Titan+One&display=swap" precedence="default" />
      <div className="w-full max-w-2xl -rotate-2 rounded-[2rem] bg-[#ffe14d] p-6 text-center shadow-[0_10px_0_#c79a00,0_44px_60px_-20px_rgb(0_40_40/.6)] sm:p-9">
        <h2 className="font-[Titan_One,sans-serif] text-[clamp(2rem,5vw,3.6rem)] leading-[0.98] text-balance">{title}</h2>
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-white">
          <div aria-hidden={!won} className="grid h-full place-content-center gap-3">
            <p className="font-[Titan_One,sans-serif] text-[clamp(2rem,6.4vw,4rem)] leading-none text-[#e5336b]">{prize}</p>
            <p className="text-3xl font-bold tracking-wide">{code}</p>
          </div>
          <canvas ref={canvas} aria-hidden className={cn("absolute inset-0 size-full cursor-grab touch-none transition-opacity duration-500", won && "pointer-events-none opacity-0")} />
        </div>
        <button
          type="button"
          onClick={() => {
            if (!won) return setWon(true);
            navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {});
          }}
          className="mt-6 min-h-14 rounded-full bg-[#3b0a45] px-9 text-xl font-bold text-white hover:bg-[#e5336b] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#3b0a45]"
        >
          {won ? (copied ? "Copied" : "Copy the code") : "Just show me"}
        </button>
        <p role="status" className="mt-4 text-lg leading-snug font-medium">{won ? note : "Rub the silver off with your finger or mouse."}</p>
      </div>
    </section>
  );
}

export default CTAScratchCard;
