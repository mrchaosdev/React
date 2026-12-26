export type Role = "lead" | "gather" | "analyse" | "make1" | "make2" | "review";
/** What a part of a job asks for. The two makers share one kind. */
export type Kind = "gather" | "analyse" | "make";

/** Cheapest first. */
export const TIERS = ["haiku", "sonnet", "opus"] as const;
export type Tier = (typeof TIERS)[number];
/** Anthropic's list price in dollars for a million tokens, read and written. */
export const PRICE: Record<Tier, [number, number]> = { haiku: [0.1, 0.5], sonnet: [2, 10], opus: [4, 20] };
export const cheaper = (a: Tier, b: Tier) => (TIERS.indexOf(a) < TIERS.indexOf(b) ? a : b);
export const above = (tier: Tier) => TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(tier) + 1)];

export type Person = {
  id: Role; kind: Kind | "lead" | "review"; name: string; job: string; body: string; never: string;
  /** First of three rows on the sheet: standing, left foot, right foot. */
  row: number;
  /** The model they work with unless you or the lead pick another one. */
  tier: Tier;
  /** Their colour in the terminal, on the floor and in the timesheet. */
  ink: string;
};

/** The whole team. Rename them here and the page, the chat and the prompts follow. */
export const STAFF: Person[] = [
  { id: "lead", kind: "lead", name: "Anh Hai", job: "Leads", body: "Reads your request, makes the task board, hands the work out and puts the result together.", never: "Never approves their own work", row: 6, tier: "opus", ink: "#7fd3ff" },
  { id: "gather", kind: "gather", name: "Tí", job: "Gathers", body: "Reads the request and your data, and writes down where every fact came from.", never: "Never guesses what is missing", row: 0, tier: "haiku", ink: "#62d98c" },
  { id: "analyse", kind: "analyse", name: "Tèo", job: "Analyses", body: "Compares, calculates and says what it means.", never: "Never changes the source data", row: 3, tier: "sonnet", ink: "#ff93a6" },
  { id: "make1", kind: "make", name: "Tủn 1", job: "Makes", body: "Writes, draws or builds one part. Two of them, so two parts can go on at once.", never: "Never touches the final result", row: 15, tier: "sonnet", ink: "#ffa866" },
  { id: "make2", kind: "make", name: "Tủn 2", job: "Makes", body: "The same job at the next desk.", never: "Never writes in someone else’s file", row: 9, tier: "sonnet", ink: "#ffdc5e" },
  { id: "review", kind: "review", name: "Bờm", job: "Checks", body: "Holds every part against its source, then the final result against the parts.", never: "Never fixes what is wrong", row: 12, tier: "sonnet", ink: "#bcb2ff" },
];

export const person = (id: Role) => STAFF.find((item) => item.id === id)!;
