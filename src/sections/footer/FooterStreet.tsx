export type FooterStreetProps = {
  brand?: string;
  shops?: { title: string; links: string[]; wall: string; roof: string }[];
  note?: string;
};

const SHOPS = [
  { title: "Bakery", links: ["Bread", "Cakes", "Order for a party"], wall: "#c65d4b", roof: "stepped" },
  { title: "Books", links: ["New this week", "Second hand", "Reading group"], wall: "#e0a458", roof: "point" },
  { title: "Post office", links: ["Opening hours", "Parcels", "Lost letters"], wall: "#5f8f8b", roof: "flat" },
  { title: "Town hall", links: ["About us", "Jobs", "Privacy"], wall: "#d98a94", roof: "round" },
];
const ROOFS: Record<string, string> = {
  stepped: "M0 100V62H44V32H92V6H208V32H256V62H300V100Z",
  point: "M0 100 150 4 300 100Z",
  flat: "M0 100V52H300V100ZM40 52V26H76V52Z",
  round: "M0 100C0 40 70 8 150 8S300 40 300 100Z",
};
const slug = (text: string) => `#${text.toLowerCase().replace(/\s+/g, "-")}`;

/** The site map as a street at dusk. Each shop is a group of links, and its lights come on when you look in. */
export function FooterStreet({ brand = "Little Market Street", shops = SHOPS, note = "The street is made up. The bread would be good." }: FooterStreetProps) {
  return (
    <footer className="overflow-hidden bg-[linear-gradient(#3c2f5c,#a3597a_62%,#f0a27c)] pt-12 font-[Signika,sans-serif] text-[#fff6e6]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Signika:wght@400..700&display=swap" precedence="default" />
      <p translate="no" className="px-5 text-center text-[clamp(2.2rem,6vw,5.6rem)] leading-none font-bold tracking-[-0.03em]">{brand}</p>
      <nav aria-label="Footer" className="mt-14 grid items-end px-3 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {shops.map((shop) => (
          <div key={shop.title} className="group flex flex-col max-lg:mt-8" style={{ color: shop.wall }}>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden className="block h-24 w-full fill-current"><path d={ROOFS[shop.roof]} /></svg>
            <div className="bg-current px-5 pb-0">
              <div aria-hidden className="grid grid-cols-3 gap-5 px-2 py-5">
                {[0, 1, 2].map((pane) => <span key={pane} className="h-16 rounded-t-full bg-[#33264d] transition-colors duration-300 group-focus-within:bg-[#ffe08a] group-hover:bg-[#ffe08a]" style={{ transitionDelay: `${pane * 90}ms` }} />)}
              </div>
              <h2 className="bg-[#33264d] py-2.5 text-center text-2xl font-semibold text-[#ffe9b8]">{shop.title}</h2>
              <ul className="mt-3 min-h-44 bg-[#fff1c9] px-4 py-4 text-lg text-[#33264d]">
                {shop.links.map((link) => <li key={link}><a href={slug(link)} className="block py-1.5 decoration-2 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-[#33264d]">{link}</a></li>)}
              </ul>
            </div>
          </div>
        ))}
      </nav>
      <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 bg-[#33264d] px-5 pt-6 pb-8 text-lg sm:px-8">
        <span>© {new Date().getFullYear()} {brand}</span>
        <span>{note}</span>
      </div>
    </footer>
  );
}

export default FooterStreet;
