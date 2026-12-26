import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/cn";

export type TabNavbarProps = {
  brand?: string;
  links?: { label: string; href: string; color: string; ink?: string }[];
};

const LINKS = [
  { label: "Shop", href: "#shop", color: "#ff6f59" },
  { label: "Repairs", href: "#repairs", color: "#ffc857" },
  { label: "Journal", href: "#journal", color: "#8ed1b2" },
  { label: "Visit", href: "#visit", color: "#254441", ink: "#ffffff" },
];

/**
 * Paper tabs hanging off the top edge. They slide up to slim coloured strips while you read down
 * and drop again when you scroll up, point at them or reach them with the keyboard.
 */
export function TabNavbar({ brand = "Pocket & Sons", links = LINKS }: TabNavbarProps) {
  const { scrollY } = useScroll();
  const [away, setAway] = useState(false);
  useMotionValueEvent(scrollY, "change", (now) => {
    const before = scrollY.getPrevious() ?? 0;
    if (Math.abs(now - before) > 2) setAway(now > before && now > 90);
  });

  const tab =
    "relative flex h-24 items-end rounded-b-2xl px-2.5 pb-3 text-[13px] font-semibold shadow-[0_3px_0_rgb(0_0_0/.14)] transition-transform duration-300 ease-[cubic-bezier(.2,.9,.25,1.15)] hover:translate-y-0 focus-visible:translate-y-0 focus-visible:outline-3 focus-visible:-outline-offset-5 focus-visible:outline-current motion-reduce:transition-none sm:px-7 sm:pb-4 sm:text-lg";

  return (
    <header className="group fixed inset-x-0 top-0 z-50 font-[Bricolage_Grotesque,sans-serif]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500..800&display=swap" precedence="default" />
      <nav aria-label="Main" className="flex items-start gap-1 px-2 sm:gap-1.5 sm:px-8">
        <a href="#top" className={cn(tab, "mr-auto bg-white font-extrabold whitespace-nowrap text-[#1c1c1c]", away ? "-translate-y-20 group-hover:-translate-y-6 group-focus-within:-translate-y-6" : "-translate-y-6")}>{brand}</a>
        {links.map((link, index) => (
          <a
            key={link.label}
            href={link.href}
            style={{ background: link.color, color: link.ink ?? "#1c1c1c", transitionDelay: `${index * 25}ms` }}
            className={cn(tab, away ? "-translate-y-20 group-hover:-translate-y-6 group-focus-within:-translate-y-6" : "-translate-y-6")}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default TabNavbar;
