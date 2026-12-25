import { useRef, useState, type FormEvent } from "react";
import { Check, Copy, FileText, Inbox, CalendarDays, Plus, Search, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";

type Contract = {
  id: string;
  vendor: string;
  kind: string;
  value: string;
  renews: string;
  days: number;
  owner: string;
  /** Last day the other side can receive the letter. */
  writeBy: string;
  clause: [string, string, string];
  page: number;
  summary: string;
};

const CONTRACTS: Contract[] = [
  {
    id: "lisbon", vendor: "Lisbon office lease", kind: "Property", value: "€84,000", renews: "3 Mar", days: 30, writeBy: "1 Feb", owner: "Ana R.", page: 4,
    clause: ["The term shall renew for a further period of twelve (12) months ", "unless either party gives written notice no fewer than thirty (30) days before the expiry date", ", such notice to be delivered to the registered address."],
    summary: "Renews for a year unless you write to them by 1 February. Post only, email does not count.",
  },
  {
    id: "cloud", vendor: "Northbank Cloud", kind: "Infrastructure", value: "$212,400", renews: "18 Mar", days: 60, writeBy: "17 Jan", owner: "Jo K.", page: 11,
    clause: ["Fees for any renewal term ", "may be increased by up to nine percent (9%)", " over the fees for the preceding term, provided that Customer is notified ninety (90) days in advance."],
    summary: "They can raise the price by 9%. You have not had the 90 day notice, so this year they cannot.",
  },
  {
    id: "payroll", vendor: "Tally Payroll", kind: "Finance", value: "$18,900", renews: "2 Apr", days: 45, writeBy: "16 Feb", owner: "Sam O.", page: 2,
    clause: ["Subscription is billed on ", "the greater of active employees or one hundred (100) seats", " in each calendar month of the term."],
    summary: "You pay for 100 seats and use 71. Ask for a lower minimum before you renew.",
  },
  {
    id: "design", vendor: "Fold design tool", kind: "Software", value: "$9,600", renews: "21 Apr", days: 30, writeBy: "22 Mar", owner: "Mia T.", page: 7,
    clause: ["Either party may terminate this agreement ", "for convenience at any time on thirty (30) days’ notice", " without penalty or refund of prepaid fees."],
    summary: "You can leave whenever you like, but what you already paid stays with them.",
  },
  {
    id: "clean", vendor: "Harbour Cleaning", kind: "Property", value: "€14,300", renews: "9 May", days: 14, writeBy: "25 Apr", owner: "Ana R.", page: 1,
    clause: ["This agreement continues month to month ", "and may be ended with fourteen (14) days’ notice", " by either party in writing or by email."],
    summary: "Month to month. Two weeks’ notice by email is enough.",
  },
];

const letter = (item: Contract) =>
  `To ${item.vendor},

We are giving you ${item.days} days’ notice under the agreement we signed with you (page ${item.page}). We do not want it to continue after ${item.renews}.

Please confirm in writing that you have received this letter.

${item.owner}
Marlow Ltd`;

const KINDS = ["All", "Property", "Software", "Infrastructure", "Finance"];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]";

function AppWindow() {
  const [kind, setKind] = useState("All");
  const [query, setQuery] = useState("");
  const [id, setId] = useState("lisbon");
  const [drafts, setDrafts] = useState<string[]>([]);
  const rows = CONTRACTS.filter(
    (item) => (kind === "All" || item.kind === kind) && item.vendor.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const current = CONTRACTS.find((item) => item.id === id)!;
  const drafted = drafts.includes(id);
  const [copied, setCopied] = useState(false);
  const letterRef = useRef<HTMLTextAreaElement>(null);
  const copy = async () => {
    letterRef.current?.select();
    try {
      await navigator.clipboard.writeText(letterRef.current?.value ?? "");
      setCopied(true);
    } catch {
      setCopied(false); // the text stays selected, so the keyboard shortcut still works
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-black/15 bg-[var(--surface)] text-sm leading-normal shadow-[0_40px_80px_-30px_rgba(20,30,70,.5)]">
      <div className="grid md:grid-cols-[1fr_24rem] lg:grid-cols-[12rem_1fr_25rem]">
        <div className="hidden border-r border-[var(--border)] bg-[#f4f5f9] p-3 lg:block">
          <p className="px-2 py-1.5 font-semibold">Marlow Ltd</p>
          <ul className="mt-3 space-y-0.5 text-[var(--muted)]">
            {[
              { icon: FileText, label: "Contracts", count: 5, on: true },
              { icon: Inbox, label: "To review", count: 2 },
              { icon: CalendarDays, label: "Dates" },
              { icon: Users, label: "Owners" },
            ].map((item) => (
              <li key={item.label} className={cn("flex items-center gap-2.5 rounded-md px-2 py-1.5", item.on && "bg-white font-medium text-[var(--foreground)] shadow-sm")}>
                <item.icon aria-hidden className="size-4" />
                {item.label}
                {item.count ? <span className="ml-auto text-xs tabular-nums">{item.count}</span> : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-4">
            <Search aria-hidden className="size-4 text-[var(--muted)]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search contracts"
              placeholder="Search contracts"
              className="h-12 w-full bg-transparent outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto border-b border-[var(--border)] px-3 py-2" role="group" aria-label="Filter by type">
            {KINDS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={kind === item}
                onClick={() => setKind(item)}
                className={cn("rounded-md px-2.5 py-1 text-[var(--muted)] hover:text-[var(--foreground)] aria-pressed:bg-[#e8ebf6] aria-pressed:text-[var(--foreground)]", focus)}
              >
                {item}
              </button>
            ))}
          </div>
          <ul className="min-h-[21rem]">
            {rows.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === id}
                  onClick={() => {
                    setId(item.id);
                    setCopied(false);
                  }}
                  className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 border-b border-[var(--border)] px-4 py-3 text-left hover:bg-[#f7f8fb] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--primary)] aria-pressed:bg-[#eef1fc] sm:grid-cols-[1fr_6rem_5rem_4rem]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{item.vendor}</span>
                    <span className="text-xs text-[var(--muted)]">{item.kind}</span>
                  </span>
                  <span className="hidden text-right tabular-nums sm:block">{item.value}</span>
                  <span className="text-right tabular-nums">{item.renews}</span>
                  <span className="hidden text-right text-[var(--muted)] sm:block">{item.owner}</span>
                </button>
              </li>
            ))}
            {rows.length === 0 ? <li className="px-4 py-10 text-center text-[var(--muted)]">Nothing matches. Clear the search or pick All.</li> : null}
          </ul>
        </div>

        <div className="border-t border-[var(--border)] bg-[#fbfbfd] p-5 md:border-t-0 md:border-l" aria-live="polite">
          <p className="text-lg font-semibold">{current.vendor}</p>
          <p className="mt-2 text-[15px]">{current.summary}</p>
          <div className="mt-4 rounded-md border border-[var(--border)] bg-white p-4 font-[Georgia,serif] text-[13px] leading-6 text-[#333846]">
            {current.clause[0]}
            <mark className="bg-[#ffe58a] text-black">{current.clause[1]}</mark>
            {current.clause[2]}
            <p className="mt-3 font-[Onest,sans-serif] text-xs text-[var(--muted)]">Page {current.page} of the signed copy</p>
          </div>
          {drafted ? (
            <div className="mt-4">
              <label htmlFor={`letter-${id}`} className="font-medium">Your letter</label>
              <textarea
                key={id}
                ref={letterRef}
                id={`letter-${id}`}
                defaultValue={letter(current)}
                onChange={() => setCopied(false)}
                className={cn("mt-1.5 h-52 w-full resize-y rounded-md border border-[var(--border-strong)] bg-white p-3 leading-relaxed", focus)}
              />
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <button type="button" onClick={copy} className={cn("flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 font-medium text-white hover:bg-[#2238a8]", focus)}>
                  {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                  {copied ? "Copied" : "Copy letter"}
                </button>
                <span className="text-[var(--muted)]">Must arrive by {current.writeBy}</span>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDrafts((all) => [...all, id])}
              className={cn("mt-4 w-full rounded-md bg-[var(--primary)] py-2.5 font-medium text-white hover:bg-[#2238a8]", focus)}
            >
              Write the letter to end it
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Months since 1 January. `write` is the last day for a letter, `renews` the day the contract rolls over. */
const YEAR = [
  { id: "cloud", write: 0.53, renews: 2.57 },
  { id: "lisbon", write: 1.02, renews: 2.08 },
  { id: "payroll", write: 1.55, renews: 3.05 },
  { id: "design", write: 2.69, renews: 3.68 },
  { id: "clean", write: 3.81, renews: 4.27 },
];
const LATE = "repeating-linear-gradient(135deg,#8d96b4 0 1.5px,transparent 1.5px 6px)";

function Year() {
  const at = (month: number) => `${(month / 5) * 100}%`;
  return (
    <div>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
        <li className="flex items-center gap-2"><span className="h-3.5 w-7 rounded-[3px] bg-[var(--primary)]" />You can still end it</li>
        <li className="flex items-center gap-2"><span className="h-3.5 w-7 rounded-[3px] border border-[#8d96b4]" style={{ background: LATE }} />Too late, it will renew</li>
      </ul>
      <div className="mt-6">
        <div>
          <div className="grid grid-cols-[8.5rem_1fr] sm:grid-cols-[12rem_1fr] border-b border-[var(--border-strong)] pb-2 text-sm text-[var(--muted)]">
            <span>Contract</span>
            <div className="grid grid-cols-5">{["Jan", "Feb", "Mar", "Apr", "May"].map((month) => <span key={month}>{month}</span>)}</div>
          </div>
          <ul>
            {YEAR.map((bar) => {
              const item = CONTRACTS.find((contract) => contract.id === bar.id)!;
              return (
                <li key={bar.id} className="grid grid-cols-[8.5rem_1fr] sm:grid-cols-[12rem_1fr] items-center border-b border-[var(--border)]">
                  <span className="pr-2 text-[15px] leading-snug">
                    {item.vendor}
                    <span className="block text-[13px] sm:hidden">Write by <b className="font-semibold">{item.writeBy}</b></span>
                  </span>
                  <div className="relative h-16 bg-[linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:20%_100%] text-[13px]">
                    <span className="absolute inset-y-4 left-0 rounded-r-[4px] bg-[var(--primary)]" style={{ width: at(bar.write) }} />
                    <span className="absolute inset-y-4 rounded-r-[4px] border border-l-0 border-[#8d96b4]" style={{ left: `calc(${at(bar.write)} + 2px)`, width: `calc(${at(bar.renews - bar.write)} - 2px)`, background: LATE }} />
                    <span className="absolute top-1/2 hidden -translate-y-1/2 pl-3 whitespace-nowrap sm:block" style={{ left: at(bar.renews) }}>
                      Write by <b className="font-semibold">{item.writeBy}</b>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Signup() {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };
  if (sent) return <p role="status" className="text-lg">This is a sample form, so nothing was sent. Connect your own here.</p>;
  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-2">
      <label htmlFor="work-email" className="font-medium">Work email</label>
      <div className="flex gap-2">
        <input id="work-email" type="email" required autoComplete="email" className={cn("h-12 min-w-0 flex-1 rounded-md border border-[var(--border-strong)] bg-white px-3", focus)} />
        <button type="submit" className={cn("rounded-md bg-[var(--foreground)] px-5 font-medium text-white hover:bg-black", focus)}>Start a trial</button>
      </div>
    </form>
  );
}

/** Software page with the product running in it: every control in the window works. */
export function AiSaasTemplate() {
  return (
    <TemplatePage
      name="AI SaaS"
      fonts={["Onest:wght@400..700"]}
      className="font-[Onest,sans-serif] text-[17px] leading-relaxed"
      theme={{
        "--background": "#f3f4f9",
        "--surface": "#ffffff",
        "--foreground": "#141a33",
        "--muted": "#59607a",
        "--border": "rgba(20,26,51,.11)",
        "--border-strong": "rgba(20,26,51,.34)",
        "--primary": "#2f49c9",
      }}
    >
      <header className="relative isolate flex flex-col bg-[#b4c4ff] lg:min-h-[min(46rem,92svh)]">
        <img
          src={`${import.meta.env.BASE_URL}images/objects/contracts.webp`}
          alt="A printed contract with one sentence marked in yellow and coloured tabs down the side"
          width={2400}
          height={1350}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[100%_30%] max-lg:static max-lg:order-last max-lg:aspect-square max-lg:h-auto lg:-z-10"
        />
          <nav aria-label="Vector" className="flex items-center gap-6 px-5 py-5 text-[15px] sm:px-8">
            <a href="#demo" className={cn("mr-auto text-lg font-semibold", focus)}>Vector</a>
            <a href="#dates" className={cn("hidden hover:underline sm:block", focus)}>Dates</a>
            <a href="#pricing" className={cn("hover:underline", focus)}>Pricing</a>
          </nav>
        <div className="px-5 pt-10 pb-12 sm:px-8 lg:w-[46%] lg:pt-[9vh]">
          <h1 className="text-[clamp(2.6rem,4.9vw,5rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance">
            Know what you signed before it renews
          </h1>
          <p className="mt-5 max-w-md text-lg">
            Vector reads your contracts, explains each one in plain words and tells you the last day you can leave.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 font-medium">
            <a href="#trial" className={cn("rounded-md bg-[var(--foreground)] px-5 py-3 text-white hover:bg-black", focus)}>Start a trial</a>
            <a href="#demo" className={cn("underline underline-offset-4", focus)}>Try five sample contracts</a>
          </div>
        </div>
      </header>

      <main>
        <section id="demo" className="px-3 pt-14 sm:px-8 lg:pt-20">
          <div className="mb-8 px-2 sm:px-0">
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Pick a contract and see the sentence that matters</h2>
            <p className="mt-3 max-w-xl text-[var(--muted)]">This is the real screen with sample data. It can also write the letter that ends the contract.</p>
          </div>
          <AppWindow />
        </section>

        <section id="dates" className="px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">You have to write weeks before the renewal date</h2>
          <p className="mt-3 mb-8 max-w-xl text-[var(--muted)]">
            Most contracts ask for notice in advance. Vector works out the last day for each one and emails the owner two weeks before it.
          </p>
          <Year />
        </section>

        <section className="grid gap-x-16 gap-y-8 bg-[var(--foreground)] px-5 py-16 text-white sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:py-24">
          <h2 className="max-w-sm text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Questions people ask before they upload anything</h2>
          <div>
            {[
              ["Does it read scanned paper?", "Yes, if a person can read the scan. When a word is unclear, Vector marks it and asks you."],
              ["Can it get a contract wrong?", "Yes. That is why every answer shows the page and the sentence it came from. It does not replace a lawyer."],
              ["Do you train on our contracts?", "No. Your files are used to answer your own questions and for nothing else."],
              ["Does it send letters by itself?", "No. It writes a draft. Someone on your team reads it and sends it."],
            ].map(([question, answer]) => (
              <details key={question} name="vector-questions" className="group border-t border-white/20 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" />
                </summary>
                <p className="max-w-xl pb-6 text-white/75">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="pricing" className="px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pricing</h2>
          <div className="mt-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Pricing">
            <table className="w-full min-w-[40rem] border-collapse bg-white text-left">
              <thead>
                <tr className="align-top">
                  <td className="w-1/4 border border-[var(--border)] p-5" />
                  {[["Small", "$49", "a month"], ["Company", "$240", "a month"], ["Group", "Ask us", "yearly"]].map(([name, price, per]) => (
                    <th key={name} scope="col" className="w-1/4 border border-[var(--border)] p-5 font-normal">
                      <span className="font-medium">{name}</span>
                      <span className="mt-2 block text-3xl font-semibold tracking-tight">{price}</span>
                      <span className="text-sm text-[var(--muted)]">{per}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Contracts", "50", "1,000", "No limit"],
                  ["People", "3", "Everyone", "Everyone"],
                  ["Drafts notices", "Yes", "Yes", "Yes"],
                  ["Approval steps", "One", "Up to five", "Your own rules"],
                  ["Where files are kept", "EU", "EU or US", "Your own storage"],
                ].map(([label, ...cells]) => (
                  <tr key={label}>
                    <th scope="row" className="border border-[var(--border)] px-5 py-3.5 font-medium">{label}</th>
                    {cells.map((cell, index) => <td key={index} className="border border-[var(--border)] px-5 py-3.5">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="trial" className="grid gap-8 border-t border-[var(--border)] bg-white px-5 py-14 sm:px-8 lg:grid-cols-2 lg:py-20">
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Try it free for 14 days with your own contracts</h2>
          <div className="lg:justify-self-end"><Signup /></div>
        </section>
      </main>
      <footer className="bg-white px-5 pt-5 pb-24 text-sm text-[var(--muted)] sm:px-8">
        <p>Vector, Marlow and every contract here are made up. The picture was made in Blender.</p>
      </footer>
    </TemplatePage>
  );
}

export default AiSaasTemplate;
