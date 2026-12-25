import type { MixerLight } from "./LightMixer";

/** Rendered by blender/room.py, which also prints the x and y of each lamp. */
export const ROOM: MixerLight[] = [
  { src: "/images/room/window.webp", label: "Moonlight", color: "#7fa4ff", level: 0.35, x: 58, y: 12 },
  { src: "/images/room/lamp.webp", label: "Desk lamp", color: "#ffb469", level: 1.1, x: 23.5, y: 33 },
  { src: "/images/room/tv.webp", label: "Television", color: "#9fe0ff", level: 1.2, x: 78, y: 67 },
];

export const ROOM_ALT = "A desk at night with a green lamp, a stack of books, a film camera and an orange television";
