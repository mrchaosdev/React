import { useState } from "react";
import { FilmStrip } from "@/components/media/film-strip/FilmStrip";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { photo } from "../shared/photo";

const STORIES = [
  { page: 6, title: "The keeper’s last winter", by: "Words by a sample author", image: "lighthouse", alt: "A stone lighthouse under a streaked sky" },
  { page: 18, title: "Steps that go under twice a day", by: "Photographs and captions", image: "harbour-steps", alt: "Two people sitting far apart on harbour steps" },
  { page: 31, title: "A mile of planks", by: "On walking piers in bad weather", image: "pier-rails", alt: "Rails running down the middle of a wooden pier" },
  { page: 44, title: "Eleven houses and a cliff", by: "A village in one afternoon", image: "cliff-village", alt: "White cottages below a dark cliff" },
  { page: 57, title: "What the marker marks", by: "An essay about distance", image: "sea-marker", alt: "A single marker standing in flat water" },
];

const REEL = ["long-pier", "pier-rails", "flat-sea", "sea-marker", "surf-rocks", "harbour-steps"];
const REEL_LABELS = ["The long pier at slack water", "Rails, looking out", "Low cloud, no wind", "The marker", "Rocks in surf", "Harbour steps, half tide"];

const link = "underline decoration-1 underline-offset-[5px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4";

/** A printed journal on screen: black and white photographs, a contents page and a long read. */
export function CoastJournalTemplate() {
  const [open, setOpen] = useState(1);
  const story = STORIES[open];

  return (
    <TemplatePage
      name="Coast Journal"
      fonts={["Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600"]}
      className="font-[Newsreader,serif] text-[19px] leading-[1.55]"
      theme={{
        "--background": "#ffffff",
        "--surface": "#f1f2f3",
        "--surface-3": "#101214",
        "--foreground": "#101214",
        "--muted": "#5a6066",
        "--border": "rgba(16,18,20,.18)",
        "--border-strong": "#101214",
        "--primary": "#ffffff",
      }}
    >
      <header className="grid lg:min-h-svh lg:grid-cols-[1fr_minmax(0,58vw)]">
        <div className="flex flex-col justify-between gap-14 px-5 py-6 sm:px-8 lg:py-8">
          <nav aria-label="Leeward" className="flex gap-6 text-base">
            <a href="#contents" className={link}>Contents</a>
            <a href="#read" className={link}>Read</a>
            <a href="#order" className={link}>Order</a>
          </nav>
          <div>
            <h1 className="text-[clamp(4rem,9.2vw,10.5rem)] leading-[0.82] font-light tracking-[-0.045em]">Leeward</h1>
            <p className="mt-6 max-w-sm text-2xl leading-snug font-light italic">
              A journal about living at the edge of the land, printed twice a year.
            </p>
          </div>
          <p className="max-w-xs text-base text-[var(--muted)]">
            Issue nine, winter. 96 pages, black ink on uncoated paper, sewn so it opens flat.
          </p>
        </div>
        <img
          src={photo("lighthouse")}
          alt="Cover photograph: a stone lighthouse under a streaked winter sky"
          fetchPriority="high"
          className="h-[70svh] w-full object-cover lg:h-full lg:max-h-svh"
        />
      </header>

      <main>
        <section id="contents" className="grid gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div className="aspect-[4/3] overflow-hidden bg-[var(--surface)] lg:sticky lg:top-8 lg:self-start">
            <img key={story.image} src={photo(story.image)} alt={story.alt} className="size-full object-cover" />
          </div>
          <div>
            <h2 className="text-xl italic">In this issue</h2>
            <ol className="mt-4">
              {STORIES.map((item, index) => (
                <li key={item.title} className="border-t border-[var(--border)]">
                  <button
                    type="button"
                    aria-pressed={index === open}
                    onClick={() => setOpen(index)}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)}
                    onFocus={() => setOpen(index)}
                    className={cn(
                      "grid w-full grid-cols-[1fr_auto] gap-x-6 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2",
                      index === open ? "text-[var(--foreground)]" : "text-[var(--muted)]",
                    )}
                  >
                    <span className="text-[clamp(1.6rem,2.7vw,2.75rem)] leading-[1.1] font-light tracking-tight">{item.title}</span>
                    <span className="text-xl tabular-nums">{item.page}</span>
                    <span className="mt-1 text-base italic">{item.by}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <figure>
          <img src={photo("flat-sea")} alt="Heavy cloud over a flat grey sea" loading="lazy" className="max-h-[92svh] w-full object-cover" />
          <figcaption className="px-5 pt-3 text-base text-[var(--muted)] italic sm:px-8">Four in the afternoon, the last week of January.</figcaption>
        </figure>

        <article id="read" className="px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="max-w-4xl text-[clamp(2.4rem,5vw,5rem)] leading-[1] font-light tracking-tight text-balance">
            Steps that go under twice a day
          </h2>
          <div className="mt-10 gap-12 md:columns-2 xl:columns-3 [&_p+p]:indent-6">
            <p className="first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-[5.4rem] first-letter:leading-[0.72]">
              Nobody in the harbour agrees on how many steps there are. The board outside the office says thirty-one. The
              woman who sells bait says thirty, because the bottom one broke away and what is there now is only rock.
            </p>
            <p>
              At high water you can sit on the ninth and keep your feet dry. By evening the ninth is a long way up, and
              the green ones below it have started to shine. People come down as far as they trust their shoes.
            </p>
            <p>
              They do not sit together. There is a distance here that everyone keeps without being told: four steps
              between strangers, two between people who have nodded before.
            </p>
            <p>
              The tide table is pinned inside the door of the café and nobody looks at it. They look at the wall
              instead, where the stone changes colour, and then they pick up their bags.
            </p>
            <p>
              A boy asks what happens to the steps when they go under. His father thinks about it for longer than the
              question seems to need. Nothing, he says. They wait.
            </p>
          </div>
        </article>

        <section aria-label="Photographs from the issue" className="bg-[var(--surface-3)] py-1">
          <FilmStrip
            frameWidth={760}
            className="[&>p]:hidden"
            frames={REEL.map((name, index) => ({
              label: REEL_LABELS[index],
              content: <img src={photo(name)} alt={REEL_LABELS[index]} loading="lazy" className="size-full object-cover grayscale" />,
            }))}
          />
        </section>

        <section id="order" className="grid gap-10 px-5 py-16 sm:px-8 md:grid-cols-[auto_1fr] md:gap-16 lg:py-24">
          <div className="relative w-56 sm:w-72">
            <img src={photo("lighthouse")} alt="The cover of issue nine" loading="lazy" className="aspect-[3/4] w-full object-cover shadow-[0_18px_40px_-18px_rgba(0,0,0,.6)]" />
            <p className="absolute top-3 left-4 text-5xl font-light tracking-tight text-white">Leeward</p>
          </div>
          <div className="self-end">
            <p className="max-w-xl text-3xl leading-snug font-light">
              Issue nine is $18 with postage. A year is two issues and costs $32.
            </p>
            <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-xl">
              <a href="mailto:orders@example.com?subject=Issue%20nine" className={link}>Order issue nine</a>
              <a href="mailto:orders@example.com?subject=A%20year" className={link}>Subscribe for a year</a>
            </p>
          </div>
        </section>
      </main>
      <footer className="border-t border-[var(--border)] px-5 pt-5 pb-24 text-base text-[var(--muted)] sm:px-8">
        <p>
          Leeward is a made-up journal with sample writing. Photographs by Tony Naccarato, Elisabetta Foco, Ireneuilia,
          Cristian Moscoso, Billy Lam, Chris Adams, Christopher Sardegna and Angelina Odemchuk.
        </p>
      </footer>
    </TemplatePage>
  );
}

export default CoastJournalTemplate;
