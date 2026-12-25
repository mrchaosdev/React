/** One clear June day for one house, in half-hour steps. Power in kW, energy in kWh. */
export type Setup = { panels: number; battery: number; car: boolean };
export type Step = {
  hour: number;
  roof: number;
  use: number;
  fromRoof: number;
  fromBattery: number;
  fromGrid: number;
  sold: number;
  /** Battery level, 0 to 1. */
  level: number;
};

export const SUNRISE = 6;
export const SUNSET = 20.5;
const STEP = 0.5;
const PANEL_KW = 0.43;
const BATTERY_KW = 3.6;

const bump = (h: number, at: number, width: number, height: number) => height * Math.exp(-(((h - at) / width) ** 2));

function roofAt(hour: number, panels: number) {
  if (hour <= SUNRISE || hour >= SUNSET) return 0;
  return panels * PANEL_KW * 0.82 * Math.sin((Math.PI * (hour - SUNRISE)) / (SUNSET - SUNRISE)) ** 1.35;
}

function useAt(hour: number, car: boolean) {
  const house = 0.32 + bump(hour, 7, 0.8, 1.5) + bump(hour, 12.8, 1.1, 0.5) + bump(hour, 18.8, 1.2, 2.1) + bump(hour, 21.3, 1.5, 0.6);
  return house + (car && hour >= 18 && hour < 21 ? 1.8 : 0);
}

export function simulate({ panels, battery, car }: Setup): Step[] {
  let stored = battery * 0.3;
  let day: Step[] = [];
  // three days running, so the battery starts the last one where a real one would
  for (let run = 0; run < 3; run++) {
    day = Array.from({ length: 48 }, (_, i) => {
      const hour = i * STEP;
      const roof = roofAt(hour + STEP / 2, panels);
      const use = useAt(hour + STEP / 2, car);
      const fromRoof = Math.min(roof, use);
      const spare = roof - fromRoof;
      const into = Math.min(spare, BATTERY_KW, (battery - stored) / STEP);
      const fromBattery = Math.min(use - fromRoof, BATTERY_KW, stored / STEP);
      stored += (into - fromBattery) * STEP;
      return { hour, roof, use, fromRoof, fromBattery, fromGrid: use - fromRoof - fromBattery, sold: spare - into, level: battery ? stored / battery : 0 };
    });
  }
  return day;
}

export const kwh = (steps: Step[], key: "roof" | "use" | "fromRoof" | "fromBattery" | "fromGrid" | "sold") =>
  steps.reduce((sum, step) => sum + step[key] * STEP, 0);

export const clock = (hour: number) =>
  `${String(Math.floor(hour) % 24).padStart(2, "0")}:${String(Math.floor((hour % 1) * 60)).padStart(2, "0")}`;
