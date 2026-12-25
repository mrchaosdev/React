import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { GPU_GB, TERMS } from "./facts";

const field = "mt-1.5 block h-12 w-full border-2 border-[#160a05] bg-white px-3 text-base text-[#160a05] outline-offset-2 focus-visible:outline-2";

export function Quote() {
  const [service, setService] = useState<"rent" | "team">("rent");
  const [count, setCount] = useState(4);
  const [hover, setHover] = useState(0);
  const [term, setTerm] = useState<(typeof TERMS)[number]>("Month");
  const [people, setPeople] = useState(50);
  const [request, setRequest] = useState("");
  const [copied, setCopied] = useState(false);

  const wish = service === "rent" ? `${count} B300 ${count === 1 ? "GPU" : "GPUs"} by the ${term.toLowerCase()}` : `Dedicated inference for ${people} people`;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCopied(false);
    setRequest(`Quote request: ${wish}\nCompany: ${form.get("company")}\nEmail: ${form.get("email")}\nWork: ${form.get("work") || "Not given"}`);
  };
  const copy = () => navigator.clipboard.writeText(request).then(() => setCopied(true), () => setCopied(false));

  return (
    <section id="quote" className="bg-[#ff5b22] px-5 py-20 text-[#160a05] lg:px-[max(2.5rem,4vw)] lg:py-28">
      <h2 className="max-w-[14ch] text-[clamp(2.4rem,6.6vw,7rem)] leading-[0.92] font-black tracking-[-0.03em] text-balance [font-stretch:118%]">How many GPUs do you need?</h2>

      <div role="tablist" aria-label="Service" className="mt-10 flex flex-wrap gap-x-8 border-b-2 border-[#160a05] text-lg font-bold">
        {([["rent", "Rent GPUs"], ["team", "Dedicated inference for a team"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={service === id} onClick={() => setService(id)} className={cn("-mb-0.5 border-b-[6px] py-3", service === id ? "border-[#160a05]" : "border-transparent opacity-75 hover:opacity-100")}>{label}</button>
        ))}
      </div>

      {service === "rent" ? (
        <div className="mt-8">
          <div className="grid grid-cols-4 gap-2 md:grid-cols-8" role="radiogroup" aria-label="Number of GPUs" onPointerLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <label key={n} onPointerEnter={(event) => event.pointerType === "mouse" && setHover(n)} className={cn("flex aspect-[4/5] cursor-pointer flex-col justify-between p-3 text-3xl font-black transition-colors duration-150 [font-stretch:120%] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 lg:p-4 lg:text-5xl", n <= (hover || count) ? "bg-[#160a05] text-white" : "ring-2 ring-[#160a05] ring-inset")}>
                <input type="radio" name="count" value={n} checked={count === n} onChange={() => setCount(n)} className="sr-only" />
                {n}
                <span aria-hidden="true" className={cn("h-2 w-full", n <= (hover || count) ? "bg-[#ff5b22]" : "bg-[#160a05]/25")} />
              </label>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
            <p className="text-xl font-bold">{((hover || count) * GPU_GB).toLocaleString("en-US")} GB of GPU memory{(hover || count) === 8 && ", the whole server"}</p>
            <fieldset className="flex">
              <legend className="sr-only">Rent by the</legend>
              {TERMS.map((item) => (
                <label key={item} className="grid h-12 cursor-pointer place-items-center px-4 font-semibold ring-1 ring-[#160a05] ring-inset has-checked:bg-[#160a05] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 sm:px-6">
                  <input type="radio" name="term" checked={term === item} onChange={() => setTerm(item)} className="sr-only" />{item}
                </label>
              ))}
            </fieldset>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid items-end gap-8 lg:grid-cols-2">
          <div>
            <label htmlFor="people" className="text-6xl font-black tabular-nums [font-stretch:120%] lg:text-8xl">{people} <span className="text-2xl lg:text-3xl">people</span></label>
            <input id="people" type="range" min={25} max={100} step={5} value={people} onChange={(event) => setPeople(Number(event.target.value))} className="mt-4 h-10 w-full accent-[#160a05]" />
          </div>
          <p className="max-w-md text-lg leading-relaxed font-medium">Your team gets its own lane on an open-source model, not a place in a shared queue. Texas Inference runs the server for you.</p>
        </div>
      )}

      <form onSubmit={submit} className="mt-14 grid gap-5 border-t-2 border-[#160a05] pt-8 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_auto] lg:items-end">
        <label className="font-semibold">Company<input name="company" required autoComplete="organization" className={field} /></label>
        <label className="font-semibold">Work email<input name="email" type="email" required autoComplete="email" className={field} /></label>
        <label className="font-semibold md:max-lg:col-span-2">What will you run?<input name="work" className={field} /></label>
        <button type="submit" className="h-12 bg-[#160a05] px-7 font-semibold text-white hover:bg-black md:max-lg:justify-self-start">Write my request</button>
      </form>
      {request ? (
        <div className="mt-8 grid gap-5 bg-white p-6 md:grid-cols-[1fr_auto] md:items-end" role="status">
          <div>
            <p className="font-bold">This page is a concept, so nothing has been sent. Your request is ready to copy.</p>
            <pre className="mt-3 overflow-x-auto font-[inherit] leading-relaxed whitespace-pre-wrap">{request}</pre>
          </div>
          <button type="button" onClick={copy} className="h-12 bg-[#160a05] px-6 font-semibold text-white">{copied ? "Copied" : "Copy request"}</button>
        </div>
      ) : (
        <p className="mt-5 font-medium">You are asking for {wish.replace("Dedicated", "dedicated")}. Prices are not public, so each request gets its own quote.</p>
      )}
    </section>
  );
}
