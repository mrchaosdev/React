import { useMediaQuery } from "./useMediaQuery";

/** Local wrapper so components never import a motion-specific API. */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
