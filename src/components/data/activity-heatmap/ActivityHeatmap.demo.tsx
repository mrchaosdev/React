import { ActivityHeatmap } from "./ActivityHeatmap";

// made-up numbers: quieter at weekends, with a week off
const END = new Date(2026, 11, 20);
const data: Record<string, number> = {};
for (let i = 0; i < 190; i += 1) {
  const day = new Date(2026, 11, 20 - i);
  const noise = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const rest = day.getDay() % 6 === 0 ? 0.25 : 1;
  const month = String(day.getMonth() + 1).padStart(2, "0");
  data[`${day.getFullYear()}-${month}-${String(day.getDate()).padStart(2, "0")}`] = i > 60 && i < 69 ? 0 : Math.floor(noise * noise * 14 * rest);
}

export default function ActivityHeatmapDemo() {
  return <ActivityHeatmap data={data} end={END} unit="pages read" />;
}
