import { useId, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";

export type CTAEmailProps = {
  title?: string;
  description?: string;
  /** Throw or reject to show the error state. Without it the form only shows its states. */
  onSubmit?: (email: string) => void | Promise<void>;
};
type Status = "idle" | "sending" | "done";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The form is an envelope: write your address on it, and it drops into the letterbox. */
export function CTAEmail({ title = "One letter a month, from a lighthouse", description = "Weather, visitors and what the sea brought in. Stop whenever you like with one press.", onSubmit }: CTAEmailProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    if (!EMAIL.test(email.trim())) {
      setError(email.trim() ? "Something is missing. It should look like name@place.com" : "Write your email address on the envelope first");
      input.current?.focus();
      return;
    }
    setError("");
    setStatus("sending");
    try {
      await Promise.all([onSubmit?.(email.trim()), new Promise((resolve) => setTimeout(resolve, 900))]);
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("It did not go through. Check your connection and post it again");
    }
  }

  return (
    <section className="relative flex min-h-[45rem] flex-col items-center overflow-hidden bg-[#9cc9ea] px-4 pt-12 font-[Atkinson_Hyperlegible,sans-serif] text-[#10294a]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" precedence="default" />
      <h2 className="max-w-[20ch] text-center text-[clamp(2.2rem,4.8vw,4.6rem)] leading-[1] font-bold tracking-[-0.04em] text-balance">{title}</h2>
      <p className="mt-4 max-w-lg text-center text-lg leading-snug">{description}</p>
      <div className="relative mt-8 w-full max-w-[40rem] flex-1">
        <div className="absolute inset-x-0 top-[17.5rem] mx-auto h-[30rem] w-[min(100%,30rem)] rounded-t-[7rem] bg-[#cf2f2a] shadow-[inset_-26px_0_0_#a92320] sm:top-[18.5rem]">
          <div className="mx-auto mt-14 h-6 w-3/4 rounded-full bg-[#2b0706]" />
          <p role="status" className="mx-auto mt-5 w-3/4 text-center text-xl font-bold text-white">{status === "done" ? "Posted. Look out on the 1st." : status === "sending" ? "Dropping it in" : "Next collection: the 1st"}</p>
        </div>
        {/* cut off level with the slot, so the envelope disappears into it */}
        <div className={cn("relative h-[21.75rem] sm:h-[22.75rem]", status !== "idle" && "pointer-events-none overflow-clip")}>
        <form
          onSubmit={submit}
          noValidate
          inert={status !== "idle"}
          className={cn("relative mx-auto w-full bg-[repeating-linear-gradient(135deg,#d63a35_0_22px,#fff_22px_44px,#26509c_44px_66px,#fff_66px_88px)] p-3 shadow-[0_18px_30px_-14px_rgb(16_41_74/.5)] transition-[translate,scale] duration-[850ms] ease-in motion-reduce:transition-none", status !== "idle" && "translate-y-[26rem] scale-50")}
        >
          <div className="grid grid-cols-[1fr_auto] gap-x-5 gap-y-6 bg-[#fdfdfb] p-5 sm:p-7">
            <label htmlFor={id} className="self-end text-lg">Your email address</label>
            <svg viewBox="0 0 80 96" aria-hidden className="w-16 sm:w-20"><path d="M0 0H80V96H0Z" fill="#f4c542" /><path d="M7 7H73V89H7Z" fill="#17305e" /><path d="M46 27 73 14V44Z" fill="#fbe58d" /><path d="M7 74q8-6 16 0t16 0 16 0 18 0V89H7Z" fill="#5fa8d8" /><path d="M29 80 34 37H46L51 80Z" fill="#fff" /><path d="M32.8 48 33.7 40H46.3L47.2 48ZM30.7 66 31.8 56H48.2L49.3 66Z" fill="#d63a35" /><path d="M30 33H50V38H30Z" fill="#d63a35" /><path d="M35 22H45V33H35Z" fill="#fbe58d" /><path d="M32 22 40 13 48 22Z" fill="#d63a35" /></svg>
            <input ref={input} id={id} type="email" autoComplete="email" spellCheck={false} placeholder="name@place.com" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={`${id}-error`} className="col-span-2 min-w-0 border-b-2 border-[#10294a] bg-transparent pb-2 text-2xl outline-none placeholder:text-[#5f7391] focus-visible:border-[#d63a35] sm:text-3xl" />
            <p id={`${id}-error`} aria-live="polite" className="min-h-12 self-center text-base leading-snug text-[#b3231e]">{error}</p>
            <button type="submit" className="min-h-12 bg-[#10294a] px-7 text-lg font-bold text-white hover:bg-black focus-visible:outline-3 focus-visible:outline-offset-3">Post it</button>
          </div>
        </form>
        </div>
      </div>
    </section>
  );
}

export default CTAEmail;
