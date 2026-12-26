import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export type LikeButtonProps = {
  count?: number;
  defaultLiked?: boolean;
  color?: string;
  onChange?: (liked: boolean) => void;
  className?: string;
};

const HEART = "M12 21C5 15.5 2 12.3 2 8.3 2 5.2 4.4 3 7.2 3c1.9 0 3.7 1 4.8 2.7C13.1 4 14.9 3 16.8 3 19.6 3 22 5.2 22 8.3c0 4-3 7.2-10 12.7Z";

export function LikeButton({ count = 0, defaultLiked = false, color = "#f0476c", onChange, className }: LikeButtonProps) {
  const [liked, setLiked] = useState(defaultLiked);
  const [bursts, setBursts] = useState(0);
  const reduced = useReducedMotion();
  const total = (count + Number(liked)).toLocaleString("en");

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`Like, ${total} so far`}
      onClick={() => {
        if (!liked) setBursts(bursts + 1);
        setLiked(!liked);
        onChange?.(!liked);
      }}
      className={cn("inline-flex h-14 items-center gap-3 rounded-full bg-[var(--surface-3)] pr-6 pl-4 text-xl font-semibold tabular-nums select-none", className)}
    >
      <span className="relative grid size-8 place-items-center">
        <motion.svg key={bursts} viewBox="0 0 24 24" aria-hidden className="size-8" initial={bursts && !reduced ? { scale: 0.3 } : false} animate={{ scale: 1 }} whileTap={reduced ? undefined : { scale: 0.8 }} transition={{ type: "spring", stiffness: 520, damping: 13 }}>
          <path d={HEART} strokeWidth="2" strokeLinejoin="round" stroke={liked ? color : "currentColor"} fill={liked ? color : "transparent"} className="transition-colors" />
        </motion.svg>
        {bursts && !reduced ? (
          <span key={`burst-${bursts}`} aria-hidden className="pointer-events-none absolute inset-0">
            {Array.from({ length: 9 }, (_, i) => {
              const turn = (i / 9) * Math.PI * 2 + 0.3;
              const far = i % 2 ? 30 : 40;
              return (
                <motion.i
                  key={i}
                  className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 rounded-full"
                  style={{ background: i % 3 ? color : "var(--primary)" }}
                  initial={{ x: 0, y: 0, scale: 1 }}
                  animate={{ x: Math.cos(turn) * far, y: Math.sin(turn) * far, scale: 0 }}
                  transition={{ duration: 0.65, ease: [0.1, 0.8, 0.3, 1] }}
                />
              );
            })}
          </span>
        ) : null}
      </span>
      <span aria-hidden className="flex overflow-hidden">
        {[...total].map((digit, i) => (
          <span key={total.length - i} className="relative inline-grid h-[1.3em] place-items-center">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={digit} initial={reduced ? false : { y: liked ? "100%" : "-100%" }} animate={{ y: 0 }} exit={reduced ? undefined : { y: liked ? "-100%" : "100%" }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
                {digit}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
    </button>
  );
}
