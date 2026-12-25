import { useState } from "react";
import { Heart } from "lucide-react";
import { PixelBurst } from "./PixelBurst";

export default function PixelBurstDemo() {
  const [likes, setLikes] = useState(128);
  return (
    <PixelBurst>
      <button
        type="button"
        onClick={() => setLikes((count) => count + 1)}
        className="flex items-center gap-4 rounded-full bg-[var(--primary)] px-9 py-5 text-3xl font-bold text-[var(--on-primary)] tabular-nums transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)]"
      >
        <Heart aria-hidden className="size-8 fill-current" />
        Like
        <span>{likes}</span>
      </button>
    </PixelBurst>
  );
}
