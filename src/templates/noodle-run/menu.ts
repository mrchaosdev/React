/** `id` is also the name of its photograph. */
export type Bowl = { id: string; name: string; body: string; price: number };

export const BOWLS: Bowl[] = [
  { id: "beef", name: "Beef pho", body: "Flat noodles, rare beef, lots of green onion.", price: 14 },
  { id: "hue", name: "Hue beef", body: "Round noodles, lemongrass and chilli oil.", price: 15 },
  { id: "chicken", name: "Chicken pho", body: "Yellow chicken, clear soup. For when you are ill.", price: 13 },
  { id: "chickpea", name: "Chickpea noodles", body: "Buckwheat noodles, carrots. No meat at all.", price: 12 },
];

export const HEAT = ["None", "Some", "A lot", "Stupid"];

/** Furthest we ride before the soup goes cold. */
export const MAX_KM = 6;
export const COOK_MINUTES = 7;

/** Three minutes a kilometre, plus the time it takes to fill the bowl. */
export const minutes = (km: number) => Math.round(COOK_MINUTES + km * 3);
export const fee = (km: number) => (km <= 2 ? 0 : km <= 4 ? 2 : 4);
export const money = (value: number) => (value === 0 ? "Free" : `$${value}`);
/** The story starts at 1:47 in the morning. */
export const arrives = (km: number) => {
  const total = 107 + minutes(km);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};
