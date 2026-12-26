import { useState } from "react";
import { ThemeSwitch } from "./ThemeSwitch";

export default function ThemeSwitchDemo() {
  const [dark, setDark] = useState(true);
  return (
    <div
      className="grid h-64 w-full place-items-center rounded-[var(--radius-lg)]"
      style={dark ? { background: "#171a2b", color: "#f3e9c8" } : { background: "#ffd873", color: "#4a2b00" }}
    >
      <ThemeSwitch dark={dark} onChange={setDark} className="size-24 bg-transparent text-current [&_svg]:size-16" />
    </div>
  );
}
