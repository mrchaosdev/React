import { useState } from "react";

/** Height of the water in metres, `hour` hours after midnight. A plain twelve and a half hour tide. */
const height = (hour: number) => 2.4 + 1.7 * Math.cos(((hour - 4.6) / 12.42) * Math.PI * 2);
const clock = (hour: number) => {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
};
const y = (hour: number) => 100 - (height(hour) / 4.8) * 100;
const CURVE = Array.from({ length: 97 }, (_, i) => `${i ? "L" : "M"}${(i / 96) * 100} ${y(i / 4)}`).join("");
const now = () => {
  const date = new Date();
  return Math.round((date.getHours() + date.getMinutes() / 60) * 6) / 6;
};

/** Drawn over the black glass in the render. Drag along the curve to read any time of the day. */
export function TideScreen() {
  const [hour, setHour] = useState(now);
  const metres = height(hour).toFixed(1);
  const rising = height(hour + 0.1) > height(hour);
  return (
    <div className="absolute top-[32.9%] left-[23.6%] h-[34.3%] w-[52.8%] overflow-hidden rounded-[6%/12%] text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white">
      <div className="absolute inset-x-[5%] top-[9%] flex items-baseline justify-between text-[3.1cqw] leading-none tabular-nums">
        <span className="font-semibold">{clock(hour)}</span>
        <span>{metres} m, {rising ? "rising" : "falling"}</span>
      </div>
      <div className="absolute inset-x-0 top-[30%] bottom-0">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path d={`${CURVE}L100 100L0 100Z`} fill="#1d7fb0" />
          <path d={CURVE} fill="none" stroke="#a8e3ff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={`M${(hour / 24) * 100} 0V100`} stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          aria-hidden
          className="absolute size-[2.2cqw] -translate-1/2 rounded-full bg-white"
          style={{ left: `${(hour / 24) * 100}%`, top: `${y(hour)}%` }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={23.75}
        step={1 / 6}
        value={hour}
        onChange={(event) => setHour(Number(event.target.value))}
        aria-label="Time of day"
        aria-valuetext={`${clock(hour)}, ${metres} metres, ${rising ? "rising" : "falling"}`}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}

/** Drawn over the blank page in the render. */
export function TodayScreen() {
  const date = new Date();
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", options).format(date);
  return (
    <time
      dateTime={date.toLocaleDateString("sv-SE")}
      className="absolute top-[24.5%] left-[28%] flex h-[49.5%] w-[44%] flex-col items-center justify-center leading-none text-[#1d1a14]"
    >
      <span className="text-[4.2cqw]">{part({ weekday: "long" })}</span>
      <span className="my-[1cqw] text-[21cqw] font-bold tracking-[-0.05em]">{date.getDate()}</span>
      <span className="text-[4.2cqw]">{part({ month: "long" })}</span>
    </time>
  );
}
