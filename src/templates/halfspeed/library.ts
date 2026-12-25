export type Style = "bossa" | "synth" | "ambient" | "house" | "dub" | "techno" | "tape" | "waltz" | "choir";

export type Album = {
  id: string;
  title: string;
  artist: string;
  genre: string;
  year: number;
  style: Style;
  bpm: number;
  /** MIDI note the whole record is built on. */
  root: number;
  minor: boolean;
  /** Page colours while the record is open. */
  paper: string;
  ink: string;
  mark: string;
  alt: string;
  tracks: [title: string, seconds: number][];
};

export type Track = { id: string; title: string; seconds: number; album: Album; number: number; seed: number };

export const ALBUMS: Album[] = [
  { id: "cord", title: "Long Distance", artist: "Call Me Ruth", genre: "Synth pop", year: 2025, style: "synth", bpm: 112, root: 57, minor: true, paper: "#f7a6c6", ink: "#2b0a1a", mark: "#8a1648", alt: "A yellow telephone cord looped over itself on pink", tracks: [["Engaged Tone", 204], ["Reverse Charges", 187], ["Three Rings", 221], ["You Hang Up", 243]] },
  { id: "pool", title: "No Lifeguard", artist: "Deep End", genre: "Beats", year: 2024, style: "tape", bpm: 82, root: 53, minor: false, paper: "#7fd0dc", ink: "#04262e", mark: "#0b5a6b", alt: "The corner of an empty tiled swimming pool", tracks: [["Shallow", 158], ["Verruca Sock", 141], ["Wave Machine", 176], ["Last Swim", 199]] },
  { id: "dominoes", title: "After You", artist: "Tall Order", genre: "House", year: 2026, style: "house", bpm: 122, root: 55, minor: true, paper: "#2f9a68", ink: "#04180e", mark: "#04180e", alt: "A spiral of dominoes on green, half of them falling", tracks: [["First to Go", 312], ["Lean", 288], ["Chain", 334], ["Double Six", 301]] },
  { id: "moon", title: "Ladder Included", artist: "Night Bus", genre: "Ambient", year: 2023, style: "ambient", bpm: 64, root: 50, minor: false, paper: "#23263a", ink: "#eceaf4", mark: "#ffd34d", alt: "A small cratered moon with a yellow ladder leaning on it", tracks: [["Rung", 246], ["Quiet Side", 318], ["Dust in the Boots", 274], ["Home by Four", 352]] },
  { id: "clementine", title: "One Blue Orange", artist: "Paloma Field", genre: "Bossa", year: 2025, style: "bossa", bpm: 96, root: 52, minor: false, paper: "#f08434", ink: "#2a0f00", mark: "#2a0f00", alt: "Rows of oranges with a single blue one", tracks: [["Market Day", 173], ["Peel", 166], ["Pith", 190], ["Not Like the Others", 214]] },
  { id: "matches", title: "Strike Anywhere", artist: "Kiln", genre: "Techno", year: 2026, style: "techno", bpm: 132, root: 45, minor: true, paper: "#1d7f97", ink: "#eefafc", mark: "#ffe066", alt: "A row of matches with the flame half-way along", tracks: [["Sulphur", 356], ["Draught", 329], ["Seven Left", 341], ["Keep Dry", 367]] },
  { id: "balloon", title: "Hold Still", artist: "Mara Lind", genre: "Ambient", year: 2022, style: "ambient", bpm: 58, root: 48, minor: true, paper: "#c4cccb", ink: "#1b1d1d", mark: "#c01016", alt: "A red balloon squeezed between two concrete blocks", tracks: [["Breath In", 287], ["Thirty Two Tonnes", 331], ["Breath Out", 305], ["Slow Leak", 392]] },
  { id: "cups", title: "Please Don’t Breathe", artist: "Kitchen Orchestra", genre: "Piano", year: 2024, style: "waltz", bpm: 138, root: 60, minor: false, paper: "#f6c52c", ink: "#2b1d00", mark: "#a1190b", alt: "Seven coffee cups stacked in a leaning tower", tracks: [["Saucer", 132], ["Best China", 148], ["Seven High", 171], ["Sorry About That", 126]] },
  { id: "marbles", title: "Cat’s Eye", artist: "Ines Okafor", genre: "Dub", year: 2023, style: "dub", bpm: 74, root: 45, minor: true, paper: "#3c2f38", ink: "#f7ecef", mark: "#ff8a5c", alt: "Glass marbles with coloured twists inside", tracks: [["Knuckle Down", 268], ["Keepsies", 291], ["Rolls Under the Fridge", 304], ["Lost Three", 277]] },
  { id: "planes", title: "Fold Here", artist: "Paper Round", genre: "House", year: 2025, style: "house", bpm: 118, root: 60, minor: false, paper: "#9bd3f4", ink: "#08233a", mark: "#c3180c", alt: "A flock of white paper planes and one red one", tracks: [["Crease", 264], ["Back of the Class", 281], ["Good Wing", 258], ["Detention", 296]] },
  { id: "staircase", title: "The Wrong Floor", artist: "The Landlords", genre: "Synth pop", year: 2022, style: "synth", bpm: 104, root: 52, minor: false, paper: "#fb8f96", ink: "#33090f", mark: "#23307a", alt: "Pink stairs leading up to a small blue door", tracks: [["Buzzer", 193], ["Mind Your Head", 208], ["Shared Hallway", 215], ["Deposit", 231]] },
  { id: "candles", title: "Power Cut", artist: "Choir of One", genre: "Choir", year: 2026, style: "choir", bpm: 66, root: 50, minor: true, paper: "#4b0d0c", ink: "#ffe9dd", mark: "#ff9a5a", alt: "Forty lit candles in the dark", tracks: [["Fuse Box", 224], ["Neighbours", 262], ["Wax", 248], ["Lights Back On", 310]] },
];

export const TRACKS: Track[] = ALBUMS.flatMap((album, a) =>
  album.tracks.map(([title, seconds], index) => ({ id: `${album.id}-${index + 1}`, title, seconds, album, number: index + 1, seed: a * 97 + index * 31 + 7 })),
);

export const GENRES = [...new Set(ALBUMS.map((album) => album.genre))].sort();
export const albumTracks = (album: Album) => TRACKS.filter((track) => track.album === album);
export const cover = (album: Album) => `${import.meta.env.BASE_URL}images/covers/${album.id}.webp`;
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Small seeded generator: the same song always comes out the same. */
export function random(seed: number) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * How full the arrangement is in each bar, 0 to 1. The player drops parts in and out by it
 * and the scrubber draws it, so the shape on screen is the song you hear.
 */
export function shape(track: Track) {
  const { bpm, style } = track.album;
  const bars = Math.max(8, Math.round((track.seconds * bpm) / 60 / (style === "waltz" ? 3 : 4)));
  const next = random(track.seed + 5);
  const quiet = 0.44 + next() * 0.14;
  const plan = [0.24, 0.5, 0.78, 0.66, 1, 0.34, 0.6, 1, 0.92, 0.3];
  const level = Array.from({ length: bars }, (_, bar) => {
    const at = (bar / bars) * plan.length;
    const block = plan[Math.min(plan.length - 1, Math.floor(at))];
    return Math.min(1, bar === bars - 1 ? 0.12 : block * (at % 1 > 0.88 ? 0.75 : 1) + (block < quiet ? 0.04 : 0));
  });
  return { bars, level };
}
