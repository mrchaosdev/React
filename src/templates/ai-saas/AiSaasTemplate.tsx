import { useRef, useState, type FormEvent } from "react";
import { Check, Copy, FileText, Inbox, CalendarDays, Search, Users } from "lucide-react";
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

const PLANS = [
  { name: "Small", price: "$49 a month", limit: "50 contracts and three people", files: "in the EU" },
  { name: "Company", price: "$240 a month", limit: "1,000 contracts and everyone who works for you", files: "in the EU or the US, as you choose" },
  { name: "Group", price: "a yearly price we agree with you", limit: "any number of contracts and people", files: "on your own storage" },
];
const hl = "bg-[#ffe58a] box-decoration-clone px-1 text-black";

/** The company's own agreement, marked up by its own product. Prices, answers and sign-up in one sheet. */
function OwnContract() {
  const [plan, setPlan] = useState(PLANS[1]);
  const [signed, setSigned] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSigned(true);
  };
  const clauses = [
    {
      title: "What you pay",
      text: <>The Customer shall pay <mark className={hl}>{plan.price}</mark> for {plan.limit}. The first fourteen (14) days are free of charge.</>,
      note: `Pick a size above and this sentence changes. That is the whole price list.`,
    },
    {
      title: "Ending it",
      text: <>This agreement runs from month to month and <mark className={hl}>may be ended by the Customer on any day, by email</mark>, without giving a reason.</>,
      note: "We sell a tool for escaping renewals. It would be odd to have one.",
    },
    {
      title: "Your files",
      text: <>Files are kept {plan.files}. The Supplier <mark className={hl}>shall not use them to train any model</mark>, nor for any purpose other than answering the Customer’s own questions.</>,
      note: "Scanned paper is fine too, if a person could read the scan.",
    },
    {
      title: "Mistakes",
      text: <>The Supplier’s summaries <mark className={hl}>may be wrong</mark>. Each one shall show the page and the sentence it was taken from.</>,
      note: "It does not replace a lawyer. It tells you which page to show them.",
    },
    {
      title: "Letters",
      text: <>The Supplier prepares drafts only. <mark className={hl}>Nothing is sent until a person at the Customer sends it.</mark></>,
      note: "You read it, you change it, you post it.",
    },
  ];
  return (
    <section id="agreement" className="bg-[#b4c4ff] px-3 py-16 sm:px-8 lg:py-28">
      <h2 className="mx-auto max-w-[62rem] px-2 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Here is our own contract. We ran it through Vector first.</h2>
      <form onSubmit={submit} className="mx-auto mt-10 max-w-[62rem] bg-white shadow-[0_2px_3px_rgb(20_30_70/.18),0_50px_80px_-40px_rgb(20_30_70/.6)]">
        <fieldset className="grid border-b border-[var(--border)] px-5 pt-8 pb-6 sm:px-12 md:grid-cols-[1fr_17rem] md:gap-x-12">
          <legend className="sr-only">Size of plan</legend>
          <div className="flex flex-wrap gap-x-7 gap-y-1 text-2xl font-semibold tracking-tight">
            {PLANS.map((item) => (
              <label key={item.name} className="cursor-pointer border-b-3 border-transparent py-1 text-[var(--muted)] hover:text-[var(--foreground)] has-checked:border-[var(--primary)] has-checked:text-[var(--foreground)] has-focus-visible:outline-2 has-focus-visible:outline-offset-4">
                <input type="radio" name="plan" checked={item === plan} onChange={() => setPlan(item)} className="sr-only" />
                {item.name}
              </label>
            ))}
          </div>
        </fieldset>
        <ol className="px-5 py-10 sm:px-12">
          {clauses.map((clause, index) => (
            <li key={clause.title} className="grid gap-x-12 gap-y-3 pb-9 md:grid-cols-[1fr_17rem]">
              <div className="font-[Georgia,serif] text-lg leading-8 text-[#262c3f]">
                <h3 className="font-bold">{index + 1}. {clause.title}</h3>
                <p>{clause.text}</p>
              </div>
              <p className="border-[var(--primary)] md:pt-9 text-[15px] leading-snug text-[#2238a8] max-md:border-l-3 max-md:pl-4">{clause.note}</p>
            </li>
          ))}
        </ol>
        <div id="trial" className="px-5 pb-12 sm:px-12">
          {signed ? (
            <p role="status" className="border-t-2 border-[var(--foreground)] pt-5 text-xl font-medium">Signed. This is a sample page, so nothing was sent.</p>
          ) : (
            <div className="grid items-end gap-x-12 gap-y-6 md:grid-cols-[1fr_17rem]">
              <div>
                <input id="work-email" type="email" required autoComplete="email" placeholder="you@company.com" className="h-16 w-full border-b-2 border-[var(--foreground)] bg-transparent font-[Georgia,serif] text-2xl italic outline-none placeholder:text-[#767c92] focus-visible:border-[var(--primary)] sm:text-3xl" />
                <label htmlFor="work-email" className="mt-2 block text-[15px] text-[var(--muted)]">Signed for the Customer, with a work email</label>
              </div>
              <button type="submit" className={cn("h-16 rounded-md bg-[var(--foreground)] px-5 text-lg font-medium text-white hover:bg-black", focus)}>Start 14 free days</button>
            </div>
          )}
        </div>
      </form>
    </section>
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
            <a href="#agreement" className={cn("hover:underline", focus)}>Price and terms</a>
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

        <OwnContract />
      </main>
      <footer className="bg-[#b4c4ff] px-5 pt-5 pb-24 text-sm sm:px-8">
        <p>Vector, Marlow and every contract here are made up. The picture was made in Blender.</p>
      </footer>
    </TemplatePage>
  );
}

export default AiSaasTemplate;
