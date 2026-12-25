import { useState, type FormEvent } from "react";
import { Check, FileText, Inbox, CalendarDays, Search, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { photo } from "../shared/photo";

type Contract = {
  id: string;
  vendor: string;
  kind: string;
  value: string;
  renews: string;
  days: number;
  owner: string;
  clause: [string, string, string];
  page: number;
  summary: string;
};

const CONTRACTS: Contract[] = [
  {
    id: "lisbon", vendor: "Lisbon office lease", kind: "Property", value: "€84,000", renews: "3 Mar", days: 30, owner: "Ana R.", page: 4,
    clause: ["The term shall renew for a further period of twelve (12) months ", "unless either party gives written notice no fewer than thirty (30) days before the expiry date", ", such notice to be delivered to the registered address."],
    summary: "Renews for a year unless you write to them by 1 February. Post only, email does not count.",
  },
  {
    id: "cloud", vendor: "Northbank Cloud", kind: "Infrastructure", value: "$212,400", renews: "18 Mar", days: 60, owner: "Jo K.", page: 11,
    clause: ["Fees for any renewal term ", "may be increased by up to nine percent (9%)", " over the fees for the preceding term, provided that Customer is notified ninety (90) days in advance."],
    summary: "They can raise the price by 9%. You have not had the 90 day notice, so this year they cannot.",
  },
  {
    id: "payroll", vendor: "Tally Payroll", kind: "Finance", value: "$18,900", renews: "2 Apr", days: 45, owner: "Sam O.", page: 2,
    clause: ["Subscription is billed on ", "the greater of active employees or one hundred (100) seats", " in each calendar month of the term."],
    summary: "You pay for 100 seats and use 71. Ask for a lower minimum before you renew.",
  },
  {
    id: "design", vendor: "Fold design tool", kind: "Software", value: "$9,600", renews: "21 Apr", days: 30, owner: "Mia T.", page: 7,
    clause: ["Either party may terminate this agreement ", "for convenience at any time on thirty (30) days’ notice", " without penalty or refund of prepaid fees."],
    summary: "You can leave whenever you like, but what you already paid stays with them.",
  },
  {
    id: "clean", vendor: "Harbour Cleaning", kind: "Property", value: "€14,300", renews: "9 May", days: 14, owner: "Ana R.", page: 1,
    clause: ["This agreement continues month to month ", "and may be ended with fourteen (14) days’ notice", " by either party in writing or by email."],
    summary: "Month to month. Two weeks’ notice by email is enough.",
  },
];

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
                  onClick={() => setId(item.id)}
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
            <p className="mt-4 flex items-start gap-2 text-[#1c6b3c]">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
              Notice drafted. {current.owner.split(" ")[0]} has to approve it before anything is sent.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setDrafts((all) => [...all, id])}
              className={cn("mt-4 w-full rounded-md bg-[var(--primary)] py-2.5 font-medium text-white hover:bg-[#2238a8]", focus)}
            >
              Draft the {current.days} day notice
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Year() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const bars = [
    { label: "Lisbon office lease", from: 0.4, to: 2.1 },
    { label: "Northbank Cloud", from: 0.55, to: 2.6 },
    { label: "Tally Payroll", from: 1.6, to: 3.05 },
    { label: "Fold design tool", from: 2.7, to: 3.7 },
    { label: "Harbour Cleaning", from: 3.8, to: 4.3 },
  ];
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Notice windows, January to June">
      <div className="min-w-[44rem]">
        <div className="grid grid-cols-6 border-b border-[var(--border-strong)] pb-2 text-sm text-[var(--muted)]">
          {months.map((month) => <span key={month}>{month}</span>)}
        </div>
        <ul className="relative space-y-2 bg-[linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:16.666%_100%] py-4">
          {bars.map((bar) => (
            <li key={bar.label} className="flex h-10 items-center" style={{ paddingLeft: `${(bar.from / 6) * 100}%` }}>
              <span className="h-full shrink-0 rounded-[4px] bg-[var(--primary)]" style={{ width: `${((bar.to - bar.from) / (6 - bar.from)) * 100}%` }} />
              <span className="pl-3 text-sm whitespace-nowrap">{bar.label}</span>
            </li>
          ))}
        </ul>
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

/** Software page where the hero is the product itself: every control in the window works. */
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
      <header className="relative isolate overflow-hidden">
        <img src={photo("dawn-sea")} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover object-top" />
        <nav aria-label="Vector" className="flex items-center gap-6 px-5 py-5 text-[15px] sm:px-8">
          <a href="#dates" className={cn("mr-auto text-lg font-semibold", focus)}>Vector</a>
          <a href="#dates" className={cn("hidden hover:underline sm:block", focus)}>Dates</a>
          <a href="#pricing" className={cn("hover:underline", focus)}>Pricing</a>
          <a href="#trial" className={cn("rounded-md bg-[var(--foreground)] px-4 py-2 font-medium text-white hover:bg-black", focus)}>Start a trial</a>
        </nav>
        <div className="grid gap-4 px-5 pt-10 pb-9 sm:px-8 lg:grid-cols-2 lg:items-end lg:pt-16">
          <h1 className="max-w-2xl text-[clamp(2.25rem,4vw,3.9rem)] leading-[1.06] font-semibold tracking-tight text-balance">
            Know what you signed before it renews
          </h1>
          <p className="max-w-lg text-lg lg:justify-self-end">
            Vector reads your contracts, tells you in plain words what each one commits you to, and shows the sentence
            it got that from.
          </p>
        </div>
        <div className="px-3 pb-12 sm:px-8 sm:pb-20"><AppWindow /></div>
      </header>

      <main>
        <section id="dates" className="px-5 py-14 sm:px-8 lg:py-20">
          <div className="mb-10 grid gap-4 lg:grid-cols-2">
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">The window to say no is shorter than you think</h2>
            <p className="max-w-lg text-[var(--muted)] lg:justify-self-end">
              Each bar is the time you have left to give notice. Miss the right-hand edge and you have bought another year.
            </p>
          </div>
          <Year />
        </section>

        <section id="pricing" className="px-5 pb-14 sm:px-8 lg:pb-20">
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
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Start with the contract you are most worried about</h2>
          <div className="lg:justify-self-end"><Signup /></div>
        </section>
      </main>
      <footer className="bg-white px-5 pt-5 pb-24 text-sm text-[var(--muted)] sm:px-8">
        <p>Vector, Marlow and every contract here are made up. Photo: Kelly Sikkema.</p>
      </footer>
    </TemplatePage>
  );
}

export default AiSaasTemplate;
