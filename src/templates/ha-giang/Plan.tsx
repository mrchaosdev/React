import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";

const base = `${import.meta.env.BASE_URL}images/ha-giang/`;
const DAYS = [
  { km: 100, from: "Hà Giang", to: "Yên Minh", hours: "5 hours riding", image: "quan-ba", text: "We check the bikes and your brakes in the car park first. Lunch is at Heaven’s Gate, then down through the pines." },
  { km: 68, from: "Yên Minh", to: "Mèo Vạc", hours: "5 hours riding", image: "ma-pi-leng", text: "The big one. Coffee in Đồng Văn old town, then Mã Pí Lèng in the afternoon, when the sun is behind you." },
  { km: 72, from: "Mèo Vạc", to: "Du Già", hours: "4 hours riding", image: "meo-vac", text: "Small roads and hardly any trucks. We reach the waterfall early enough to swim." },
  { km: 110, from: "Du Già", to: "Hà Giang", hours: "4 hours riding", image: "rice", text: "A slow morning through the rice, and back in the city by three. The bus to Hanoi leaves at four." },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** What the hills look like, month by month. */
const SEASONS = [
  { name: "Plum and peach blossom", months: [1, 2], colour: "#f3b4c4", ink: "#3d0d1d", text: "Cold, often misty, and the villages are white and pink. Bring gloves." },
  { name: "Warm and quiet", months: [3], colour: "#a8d38a", ink: "#12300a", text: "New leaves, long days and few other riders." },
  { name: "Water in the terraces", months: [4, 5], colour: "#8ccbe0", ink: "#06303e", text: "Farmers flood the steps before planting, and each one mirrors the sky." },
  { name: "Heavy rain", months: [6, 7], colour: "#8792a8", ink: "#0f1626", text: "Landslides can close the road. We run fewer trips and may change the route on the day." },
  { name: "Golden rice", months: [8], colour: "#f4b92f", ink: "#362300", text: "The rice is ripe from the middle of September. It is cut in about two weeks." },
  { name: "Buckwheat flowers", months: [9, 10], colour: "#e77f9f", ink: "#3d0719", text: "Pink fields between grey rocks, dry roads and clear air. Book early for these two months." },
  { name: "Cold and clear", months: [11, 0], colour: "#d9dfe8", ink: "#131a2a", text: "It can get close to freezing on the passes. The views are the best of the year." },
];
const RIDES = [
  { id: "driver", name: "Sit behind a driver", price: 320, text: "No licence needed. Your driver grew up here and speaks some English." },
  { id: "semi", name: "Ride a 110 cc", price: 260, text: "Four gears and no clutch. Good if you ride a scooter at home." },
  { id: "manual", name: "Ride a 150 cc", price: 295, text: "Clutch, five gears and better brakes on the way down." },
];

export function Plan() {
  const [month, setMonth] = useState(9);
  const [ride, setRide] = useState("driver");
  const [people, setPeople] = useState(2);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const season = SEASONS.find((item) => item.months.includes(month))!;
  const choice = RIDES.find((item) => item.id === ride)!;
  const title = "font-[Dela_Gothic_One,sans-serif] text-[clamp(2.2rem,5.6vw,5.6rem)] leading-[1.02] text-balance";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCopied(false);
    setNote(`Hà Giang loop, ${MONTHS[month]}\n${people} ${people === 1 ? "person" : "people"}, ${choice.name.toLowerCase()}\nTotal: $${choice.price * people}\nName: ${form.get("name")}\nEmail: ${form.get("email")}`);
  };

  return (
    <main>
      <section className="px-5 pt-24 pb-20 sm:px-8 lg:pt-36 lg:pb-32">
        <h2 className={cn(title, "max-w-[14ch]")}>Four days, one road at a time</h2>
        <ol className="mt-14 space-y-3">
          {DAYS.map((day, i) => (
            <li key={day.to} className="group relative grid overflow-hidden bg-[#1a2653] md:grid-cols-[1fr_1.25fr] lg:h-80">
              <div className="flex flex-col justify-between gap-8 p-6 lg:p-8">
                <h3 className="font-[Dela_Gothic_One,sans-serif] text-2xl leading-tight lg:text-4xl"><span className="text-[#ff8c72]">{i + 1}</span> {day.from} to {day.to}</h3>
                <div>
                  <p className="max-w-[46ch] leading-relaxed">{day.text}</p>
                  <p className="mt-3 font-semibold text-[#ffc56b]">{day.km} km, about {day.hours}</p>
                </div>
              </div>
              <img src={`${base}${day.image}.webp`} alt={`Illustration of the road near ${day.to}`} loading="lazy" width={1400} height={700} className="h-56 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] md:h-full md:min-h-72 lg:min-h-0" />
            </li>
          ))}
        </ol>
      </section>

      <section className="px-5 py-20 transition-colors duration-500 sm:px-8 lg:py-28" style={{ background: season.colour, color: season.ink }}>
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <h2 className={title}>{season.name}</h2>
          <p aria-live="polite" className="max-w-[40ch] text-xl leading-relaxed font-medium">{season.text}</p>
        </div>
        <div role="radiogroup" aria-label="Month" className="mt-12 grid grid-cols-6 gap-1 lg:mt-20 lg:grid-cols-12">
          {MONTHS.map((name, i) => (
            <label key={name} className={cn("grid h-16 cursor-pointer place-items-center text-lg font-bold transition-[height,margin] duration-300 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 lg:h-32", i === month ? "lg:-mt-8 lg:h-40" : "")} style={i === month ? { background: season.ink, color: season.colour } : { boxShadow: `inset 0 0 0 2px ${season.ink}` }}>
              <input type="radio" name="month" className="sr-only" checked={i === month} onChange={() => setMonth(i)} />{name}
            </label>
          ))}
        </div>
      </section>

      <section id="book" className="bg-[#fdf3df] px-5 pt-20 pb-32 text-[#10204a] sm:px-8 lg:pt-32">
        <h2 className={cn(title, "max-w-[12ch]")}>Book your seat</h2>
        <form onSubmit={submit} className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <fieldset>
            <legend className="mb-4 text-xl font-bold">How do you want to ride?</legend>
            {RIDES.map((item) => (
              <label key={item.id} className="grid cursor-pointer grid-cols-[1fr_auto] items-baseline gap-x-6 border-t-2 border-[#10204a] py-5 transition-[padding,background-color] duration-200 last:border-b-2 has-checked:bg-[#10204a] has-checked:px-5 has-checked:text-[#fdf3df] has-focus-visible:outline-3 has-focus-visible:outline-offset-3">
                <input type="radio" name="ride" className="sr-only" checked={ride === item.id} onChange={() => setRide(item.id)} />
                <span className="font-[Dela_Gothic_One,sans-serif] text-xl lg:text-3xl">{item.name}</span>
                <span className="text-xl font-bold tabular-nums lg:text-2xl">${item.price}</span>
                <span className="mt-1 max-w-[46ch] leading-relaxed">{item.text}</span>
              </label>
            ))}
            <p className="mt-5 max-w-[60ch] leading-relaxed">The price is for one person and four days. It covers the bike, fuel, helmet, three nights, all meals and the guide. To ride yourself you need a licence that is valid for motorbikes in Vietnam, and insurance that covers it.</p>
          </fieldset>
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#10204a] pb-4">
              <span className="text-xl font-bold">People</span>
              <span className="flex items-center gap-2">
                <button type="button" aria-label="One person fewer" disabled={people === 1} onClick={() => setPeople(people - 1)} className="grid size-12 place-items-center bg-[#10204a] text-2xl text-[#fdf3df] disabled:opacity-35">−</button>
                <output className="w-12 text-center font-[Dela_Gothic_One,sans-serif] text-3xl tabular-nums">{people}</output>
                <button type="button" aria-label="One person more" disabled={people === 8} onClick={() => setPeople(people + 1)} className="grid size-12 place-items-center bg-[#10204a] text-2xl text-[#fdf3df] disabled:opacity-35">+</button>
              </span>
            </div>
            <label className="block font-semibold">Month
              <select value={month} onChange={(event) => setMonth(Number(event.target.value))} className="mt-1.5 block h-12 w-full border-2 border-[#10204a] bg-white px-3">{MONTHS.map((name, i) => <option key={name} value={i}>{name}: {SEASONS.find((item) => item.months.includes(i))!.name.toLowerCase()}</option>)}</select>
            </label>
            <label className="block font-semibold">Name<input name="name" required autoComplete="name" className="mt-1.5 block h-12 w-full border-2 border-[#10204a] bg-white px-3" /></label>
            <label className="block font-semibold">Email<input name="email" type="email" required autoComplete="email" className="mt-1.5 block h-12 w-full border-2 border-[#10204a] bg-white px-3" /></label>
            <button type="submit" className="flex h-16 w-full items-center justify-between bg-[#e5321f] px-6 text-lg font-bold text-white transition-colors hover:bg-[#c92512]"><span>Ask for these seats</span><span className="tabular-nums">${choice.price * people}</span></button>
            {note && (
              <div role="status" className="bg-white p-5">
                <p className="font-bold">This is a sample page, so nothing was sent. Here is your request.</p>
                <pre className="mt-3 font-[inherit] leading-relaxed whitespace-pre-wrap">{note}</pre>
                <button type="button" onClick={() => navigator.clipboard.writeText(note).then(() => setCopied(true), () => setCopied(false))} className="mt-4 h-11 bg-[#10204a] px-5 font-semibold text-[#fdf3df]">{copied ? "Copied" : "Copy"}</button>
              </div>
            )}
          </div>
        </form>
        <p className="mt-20 max-w-[70ch] border-t-2 border-[#10204a] pt-5 text-sm leading-relaxed">Bốn Ngày is a made-up tour company, and the prices are samples. The towns, passes and river are real. The scenery is drawn by code and is not a map.</p>
      </section>
    </main>
  );
}
