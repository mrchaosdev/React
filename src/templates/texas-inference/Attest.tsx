import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const FILES = [
  { name: "Boot firmware", good: "firmware 2.14 signed", bad: "firmware 2.14 patched" },
  { name: "System kernel", good: "kernel 6.12 signed", bad: "kernel 6.12 + debug" },
  { name: "Model server", good: "server 1.8 signed", bad: "server 1.8 + logging" },
];

async function digest(lines: string[]) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(lines.join("\n"))));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** The idea behind attestation, with a real SHA-256: change one part and the fingerprint no longer matches. */
export function Attest() {
  const [changed, setChanged] = useState([false, false, false]);
  const [expected, setExpected] = useState("");
  const [found, setFound] = useState("");

  useEffect(() => {
    void digest(FILES.map((file) => file.good)).then(setExpected);
  }, []);
  useEffect(() => {
    let live = true;
    void digest(FILES.map((file, i) => (changed[i] ? file.bad : file.good))).then((next) => live && setFound(next));
    return () => {
      live = false;
    };
  }, [changed]);

  const match = !changed.includes(true);
  return (
    <div className="grid gap-px bg-white/20 ring-1 ring-white/20 lg:grid-cols-2">
      <div className="bg-[#111214] p-6 lg:p-10">
        <h3 className="text-2xl font-bold [font-stretch:110%]">Change something on the server</h3>
        <p className="mt-2 max-w-md text-white/75">Pretend somebody got in. Switch any of these and see what the check finds.</p>
        <ul className="mt-6">
          {FILES.map((file, i) => (
            <li key={file.name} className="border-t border-white/20 last:border-b">
              <label className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-3">
                <span><span className="block font-semibold">{file.name}</span><code className={cn("text-sm", changed[i] ? "text-[#ff8a5f]" : "text-white/70")}>{changed[i] ? file.bad : file.good}</code></span>
                <input type="checkbox" role="switch" aria-label={`Change the ${file.name.toLowerCase()}`} checked={changed[i]} onChange={() => setChanged((all) => all.map((value, j) => (j === i ? !value : value)))} className="peer sr-only" />
                <span aria-hidden="true" className="relative h-7 w-13 shrink-0 bg-white/25 transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:bg-white after:transition-transform peer-checked:bg-[#ff5b22] peer-checked:after:translate-x-6 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white" />
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div className={cn("flex flex-col justify-between gap-8 p-6 transition-colors duration-300 lg:p-10", match ? "bg-[#111214]" : "bg-[#ff5b22] text-[#160a05]")}>
        <div className="space-y-6">
          {[["Fingerprint you expect", expected], ["Fingerprint the server sent", found]].map(([label, value]) => (
            <div key={label}>
              <p className="font-semibold">{label}</p>
              <p className="mt-2 grid grid-cols-[repeat(16,minmax(0,1fr))] font-mono text-[clamp(.8rem,1.25vw,1.15rem)] leading-relaxed" aria-label={value.slice(0, 12)}>
                {[...value.padEnd(64, "0")].map((letter, i) => <span key={i} aria-hidden="true" className={cn(letter !== expected[i] && "font-bold", letter === expected[i] && !match && "opacity-45")}>{letter}</span>)}
              </p>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="text-2xl leading-tight font-bold [font-stretch:110%] lg:text-3xl">{match ? "They match. Your keys are sent and work can start." : "They do not match. Your keys stay with you."}</p>
      </div>
    </div>
  );
}
