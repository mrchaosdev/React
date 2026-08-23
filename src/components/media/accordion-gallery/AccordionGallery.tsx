import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from "react";
import gsap from "gsap";
import { cn } from "@/lib/cn";

export type AccordionGalleryItem = {
  image: string;
  label: string;
  link?: string;
  alt?: string;
};

export type AccordionGalleryProps = {
  items?: AccordionGalleryItem[];
  defaultIndex?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number;
  gap?: number;
  radius?: number;
  /** How much of the row the active panel claims, 0.2–0.9. */
  expandRatio?: number;
  orientation?: "horizontal" | "vertical";
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: "hover" | "click";
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
};

const GRADIENT_PAIRS: [string, string][] = [
  ["#994ff3", "#4fc4cf"],
  ["#f97316", "#a855f7"],
  ["#14b8a6", "#6366f1"],
  ["#ec4899", "#f59e0b"],
  ["#3b82f6", "#22d3ee"],
];

function placeholderImage(index: number): string {
  const [from, to] = GRADIENT_PAIRS[index % GRADIENT_PAIRS.length];
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='1200'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
    `<stop offset='0%' stop-color='${from}'/><stop offset='100%' stop-color='${to}'/>` +
    `</linearGradient></defs><rect width='900' height='1200' fill='url(#g)'/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

const DEFAULT_ITEMS: AccordionGalleryItem[] = ["Canyon", "Ridgeline", "Falls", "Harbour", "Skyline"].map(
  (label, i) => ({ image: placeholderImage(i), label }),
);

/**
 * Panels expand on hover or focus, revealing parallax imagery and captions
 * — ported from React Bits' AccordionGallery. Every panel's flex-grow,
 * 3D tilt, media parallax/grayscale and label fade run through one GSAP
 * timeline built fresh on each active-index change, all starting at time 0
 * so they land in sync regardless of each property's own easing.
 */
export function AccordionGallery({
  items = DEFAULT_ITEMS,
  defaultIndex = 2,
  accentColor = "#ffffff",
  overlayColor = "#060010",
  textColor = "#ffffff",
  height = 460,
  gap = 10,
  radius = 16,
  expandRatio = 0.52,
  orientation = "horizontal",
  duration = 0.6,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 8,
  stagger = 0.06,
  trigger = "hover",
  showLabels = true,
  grayscale = true,
  className,
}: AccordionGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const textRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);

  const vertical = orientation === "vertical";
  const count = items.length;
  const [active, setActive] = useState(Math.min(Math.max(defaultIndex, 0), count - 1));

  const prefersReduced =
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current;
      if (!panels.length) return;

      const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
      const mediaSize = mediaSizeRef.current;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];

        const rot = isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = vertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(panel, { flexGrow: isActive ? grow : 1, ...rotProp, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * mediaSize * 0.06;
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: vertical ? 0 : isActive ? 0 : shift,
              y: vertical ? (isActive ? 0 : shift) : 0,
              "--ag-gray": gray,
              "--ag-dim": isActive ? 0 : 0.35,
              duration: dur,
              ease,
            },
            0,
          );
        }

        if (showLabels && bar && text) {
          if (isActive) {
            tl.to([bar, text], { opacity: 1, x: 0, duration: dur, ease, stagger: prefersReduced ? 0 : stagger }, 0);
          } else {
            tl.to([bar, text], { opacity: 0, x: -14, duration: dur * 0.6, ease }, 0);
          }
        }
      });

      tlRef.current = tl;
    },
    [active, count, expandRatio, duration, ease, vertical, tilt, parallax, grayscale, showLabels, stagger, prefersReduced],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - gap * (count - 1), 120);
      const size = Math.max(140, usable * Math.min(Math.max(expandRatio, 0.2), 0.9) * 1.22);
      mediaSizeRef.current = size;
      el.style.setProperty("--ag-media-size", `${size}px`);
      applyLayout(!firstRunRef.current);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyLayout, gap, count, expandRatio, vertical]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyLayout]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    [],
  );

  const handleEnter = (i: number) => {
    if (trigger === "hover") setActive(i);
  };

  const handleClick = (i: number, e: MouseEvent) => {
    if (i !== active) {
      e.preventDefault();
      setActive(i);
    }
  };

  const handleKeyDown = (i: number, e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i + 1) % count);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i - 1 + count) % count);
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "flex w-full max-w-full flex-row [perspective:1400px] [perspective-origin:50%_50%]",
        vertical && "flex-col",
        "max-[520px]:h-auto! max-[520px]:flex-col max-[520px]:[perspective:none]",
        className,
      )}
      style={
        {
          "--ag-accent": accentColor,
          "--ag-overlay": overlayColor,
          "--ag-text": textColor,
          "--ag-gap": `${gap}px`,
          "--ag-radius": `${radius}px`,
          gap: `${gap}px`,
          height: vertical ? `${Math.round(height * 1.6)}px` : `${height}px`,
        } as CSSProperties
      }
      role="list"
      aria-label="Image accordion gallery"
    >
      {items.map((item, i) => {
        const isActive = i === active;
        const Tag = (item.link ? "a" : "div") as unknown as ComponentType<
          HTMLAttributes<HTMLElement> & { href?: string; ref?: Ref<HTMLElement> }
        >;
        return (
          <Tag
            key={i}
            ref={(el: HTMLElement | null) => {
              panelRefs.current[i] = el;
            }}
            className="relative block min-h-0 min-w-0 flex-1 origin-center cursor-pointer overflow-hidden bg-[#0a0713] no-underline shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] [-webkit-tap-highlight-color:transparent] [transform-style:preserve-3d] will-change-[flex-grow,transform] outline-none focus-visible:shadow-[0_0_0_2px_var(--ag-accent),0_10px_30px_-18px_rgba(0,0,0,0.8)] motion-reduce:will-change-auto max-[520px]:min-h-[84px] max-[520px]:transform-none!"
            style={{ borderRadius: `${radius}px` }}
            href={item.link || undefined}
            onClick={(e: MouseEvent) => handleClick(i, e)}
            onMouseEnter={() => handleEnter(i)}
            onFocus={() => setActive(i)}
            onKeyDown={(e: KeyboardEvent) => handleKeyDown(i, e)}
            role="listitem"
            tabIndex={0}
            aria-current={isActive ? "true" : undefined}
            aria-label={item.label}
          >
            <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <span
                ref={(el) => {
                  mediaRefs.current[i] = el;
                }}
                className={cn(
                  "absolute top-1/2 left-1/2 [filter:grayscale(var(--ag-gray))] will-change-[transform,filter] motion-reduce:will-change-auto",
                  vertical ? "h-[var(--ag-media-size)] w-full" : "h-full w-[var(--ag-media-size)]",
                  "max-[520px]:h-[var(--ag-media-size)] max-[520px]:w-full",
                )}
                style={{ "--ag-gray": 1, "--ag-dim": 0.35 } as CSSProperties}
              >
                <img
                  className="size-full object-cover select-none [-webkit-user-drag:none]"
                  src={item.image}
                  alt={item.alt || item.label || ""}
                  draggable={false}
                />
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 [background:linear-gradient(180deg,transparent_45%,color-mix(in_srgb,var(--ag-overlay)_78%,transparent)_100%),color-mix(in_srgb,var(--ag-overlay)_calc(var(--ag-dim,0.35)*100%),transparent)]"
              />
            </span>
            {showLabels ? (
              <span aria-hidden className="pointer-events-none absolute right-5 bottom-5 left-5 z-2 flex items-center gap-3">
                <span
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                  className="h-[26px] w-[3px] flex-none rounded-[3px] opacity-0 [background:var(--ag-accent)] [box-shadow:0_0_12px_color-mix(in_srgb,var(--ag-accent)_60%,transparent)]"
                />
                <span
                  ref={(el) => {
                    textRefs.current[i] = el;
                  }}
                  className="overflow-hidden text-[clamp(1rem,1.4vw,1.4rem)] font-semibold tracking-[0.01em] whitespace-nowrap text-ellipsis opacity-0 [color:var(--ag-text)] [text-shadow:0_2px_14px_rgba(0,0,0,0.55)]"
                >
                  {item.label}
                </span>
              </span>
            ) : null}
          </Tag>
        );
      })}
    </div>
  );
}
