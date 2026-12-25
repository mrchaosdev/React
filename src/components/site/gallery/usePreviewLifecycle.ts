import { useEffect, useRef, useState } from "react";

/** Mount this far before a preview scrolls into view. */
const MOUNT_MARGIN = "400px";
/** Unmount only once it is this far away, so small scrolls never remount. */
const UNMOUNT_MARGIN = "1400px";

/**
 * Keeps a gallery of ~100 live demos affordable: a preview mounts when it gets
 * close, pauses as soon as it leaves the screen, and unmounts once it is far
 * away. The box it lives in has a fixed aspect ratio, so none of this moves
 * the layout.
 */
export function usePreviewLifecycle<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [mounted, setMounted] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const watch = (
      rootMargin: string,
      onChange: (intersecting: boolean) => void,
    ) => {
      const observer = new IntersectionObserver(
        (entries) => onChange(entries[entries.length - 1].isIntersecting),
        { rootMargin },
      );
      observer.observe(node);
      return observer;
    };

    const observers = [
      watch(MOUNT_MARGIN, (near) => near && setMounted(true)),
      watch(UNMOUNT_MARGIN, (inRange) => !inRange && setMounted(false)),
      watch("0px", setOnScreen),
    ];
    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  return { ref, mounted, onScreen };
}
