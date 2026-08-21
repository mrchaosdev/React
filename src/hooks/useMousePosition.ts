import { useEffect, useRef, useState } from "react";

type Position = { x: number; y: number };

/** Window-level pointer position. Passive listener, cleaned up on unmount. */
export function useMousePosition(enabled = true) {
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) =>
      setPosition({ x: event.clientX, y: event.clientY });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled]);

  return position;
}

/** Pointer position relative to a ref'd element, normalised 0→1 as well. */
export function useRelativeMousePosition<T extends HTMLElement>(
  enabled = true,
) {
  const ref = useRef<T>(null);
  const [position, setPosition] = useState({ x: 0, y: 0, nx: 0.5, ny: 0.5 });

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      setPosition({ x, y, nx: x / rect.width, ny: y / rect.height });
    };
    node.addEventListener("pointermove", onMove, { passive: true });
    return () => node.removeEventListener("pointermove", onMove);
  }, [enabled]);

  return { ref, ...position };
}
