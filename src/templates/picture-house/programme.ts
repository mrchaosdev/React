export type Film = {
  id: string;
  title: string;
  by: string;
  minutes: number;
  still: string;
  alt: string;
  note: string;
  shows: { day: string; time: string }[];
};

const still = (name: string) => `${import.meta.env.BASE_URL}images/films/${name}.webp`;

export const FILMS: Film[] = [
  {
    id: "down",
    title: "The Long Way Down",
    by: "Ines Marlow",
    minutes: 104,
    still: still("long-way-down"),
    alt: "A red spiral staircase seen from the top, a warm light at the bottom",
    note: "A caretaker has one night to clear a tower of seven floors. Someone on each floor will not leave.",
    shows: [{ day: "Thu", time: "20:15" }, { day: "Fri", time: "20:15" }, { day: "Sat", time: "17:30" }],
  },
  {
    id: "salt",
    title: "Salt",
    by: "Teo Brandt",
    minutes: 88,
    still: still("salt"),
    alt: "A red door standing open in a flat of white salt heaps",
    note: "Two sisters inherit a salt works, a debt, and a door nobody will explain.",
    shows: [{ day: "Thu", time: "17:30" }, { day: "Sat", time: "20:15" }],
  },
  {
    id: "ferry",
    title: "Night Ferry",
    by: "Odile Karr",
    minutes: 121,
    still: still("night-ferry"),
    alt: "A small ferry with every window lit, crossing black water under the moon",
    note: "The last crossing of the season leaves with one passenger too many.",
    shows: [{ day: "Fri", time: "17:30" }, { day: "Sun", time: "19:00" }],
  },
  {
    id: "orchard",
    title: "The Orchard",
    by: "Sam Whitlow",
    minutes: 96,
    still: still("orchard"),
    alt: "Two rows of fruit trees at the end of the day, a ladder left against one",
    note: "Six pickers, eleven days, one ladder. Shot in the order it happened.",
    shows: [{ day: "Sat", time: "14:00" }, { day: "Sun", time: "15:30" }],
  },
];

export const ROWS = [..."ABCDEFGHJKL"];
export const PER_SIDE = 9;

/** Same seats taken every time you open the same showing. */
export function takenSeats(showing: string) {
  let seed = [...showing].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  const taken = new Set<string>();
  const next = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  for (const row of ROWS) {
    for (let n = 1; n <= PER_SIDE * 2; n++) {
      // couples in the middle rows go first
      if (next() < 0.16) {
        taken.add(row + n);
        if (n < PER_SIDE * 2 && next() < 0.7) taken.add(row + (n + 1));
      }
    }
  }
  return taken;
}

/**
 * Your seat and where you look from it, from the measurements of the room in
 * blender/cinema.py: seats from 1.25 m off centre, rows 1.02 m apart, a floor
 * that falls 1.6 m, and a 9.2 by 5.2 m screen. Row 0 is the front.
 */
export function viewFrom(row: number, seat: number) {
  const x = seat <= PER_SIDE ? -(1.25 + (PER_SIDE - seat) * 0.6) : 1.25 + (seat - PER_SIDE - 1) * 0.6;
  const y = 11.1 + (ROWS.length - 1 - row) * 1.02;
  const eye = -1.6 * Math.min(1, Math.max(0, (y - 10) / 12)) + 1.15;
  const across = -x;
  const ahead = 26.4 - y;
  const above = 1.85 - eye;
  const flat = Math.hypot(across, ahead);
  return { across, ahead, above, yaw: Math.atan2(across, ahead), tilt: Math.atan2(above, flat), distance: Math.round(Math.hypot(flat, above)) };
}
