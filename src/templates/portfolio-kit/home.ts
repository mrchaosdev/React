import data from "./home.json";

export type Opening = { side: string; from: number; to: number; sill: number; head: number; parts: number; door?: boolean };
export type Door = { axis: string; wall: number; from: number; to: number; hinge?: string; swing?: number; open?: boolean };
export type Thing = [kind: string, x: number, y: number, wide: number, deep: number, turn: number];
export type Room = { name: string; box: number[]; floor: string; note: string };
export type Floor = { name: string; rooms: Room[]; walls: number[][]; openings: Opening[]; doors: Door[]; things: Thing[] };

/** The same numbers that blender/home.py builds the model from. Metres. */
export const HOME = data;
export const FLOORS = data.floors as unknown as Floor[];
export const [WIDE, DEEP] = data.size;
export const TAN = Math.tan((data.pitch * Math.PI) / 180);
export const RIDGE = data.eaves + (DEEP / 2) * TAN;
/** Where the section drawing and the first cut through the model are taken. */
export const CUT = 3;
export const area = ({ box: [a, b, c, d] }: Room) => (c - a) * (d - b);
export const TOTAL = FLOORS.flatMap((floor) => floor.rooms).reduce((sum, room) => sum + area(room), 0);

export type Sheet = "ground" | "first" | "section" | "south" | "east";
