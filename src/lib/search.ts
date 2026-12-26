/**
 * One search for the whole site. It forgives typos and word order, knows that a "carousel" is also a
 * "slider", and understands Vietnamese with or without accents.
 */
export type SearchDoc = {
  name: string;
  /** Category, family or other short labels. */
  labels: string[];
  tags: string[];
  text: string;
};
export type SearchResult<T> = { hits: T[]; /** No entry had every word, so these only come close. */ close: boolean };

export function fold(text: string) {
  return text.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
const words = (text: string) => fold(text).split(/[^a-z0-9]+/).filter(Boolean);

/** Words in one row mean the same thing here. */
const SAME = [
  "carousel slider slideshow swiper gallery coverflow",
  "navbar navigation nav menu header topbar",
  "sidebar drawer rail",
  "loader loading spinner skeleton progress wait",
  "form input field textbox",
  "toast notification alert snackbar message",
  "modal dialog popup sheet drawer overlay",
  "switch toggle",
  "otp pin code verification",
  "upload dropzone file attachment",
  "password login signin signup auth",
  "pricing price plans cost",
  "testimonial testimonials review reviews quote guestbook",
  "cta conversion newsletter signup",
  "email newsletter mail",
  "faq questions help chat",
  "hero landing banner headline",
  "logos brands clients companies",
  "stats statistics numbers metrics counter",
  "chart graph sparkline heatmap data",
  "stars starfield space night sky galaxy",
  "particles dots snow dust",
  "text typography heading title letters words",
  "typing typewriter",
  "glow neon shine light",
  "cursor pointer mouse trail",
  "drag swipe reorder sortable",
  "3d three webgl",
  "background backdrop wallpaper",
  "image photo picture media",
  "like heart favourite",
  "delete confirm hold",
  "slider range knob",
  "theme dark light mode",
  "tags chips",
  "kanban board trello tasks",
  "music audio song player radio",
  "shop store ecommerce product",
  "portfolio resume cv personal",
  "ai saas startup",
  "crypto web3 token blockchain",
  "travel trip tour",
  "magnet magnetic",
  "tabs segmented",
  "accordion expand collapse",
  "compare comparison before after",
  "scratch coupon voucher",
  "calendar activity contributions heatmap",
].map((row) => row.split(" "));

/** Vietnamese, written without accents. Longer phrases are tried first. */
const VIETNAMESE: Record<string, string> = {
  "nut bam": "button", "nut": "button", "bam": "button", "chu chay": "marquee", "chu": "text", "van ban": "text", "tieu de": "heading",
  "nen sao": "starfield", "hinh nen": "background", "nen": "background", "bau troi": "stars", "sao": "stars", "mua sao bang": "meteors", "sao bang": "meteors",
  "con tro chuot": "cursor", "con tro": "cursor", "chuot": "cursor", "cuon trang": "scroll", "cuon": "scroll", "vuot": "swipe", "keo tha": "drag", "keo": "drag",
  "thanh dieu huong": "navbar", "thanh menu": "navbar", "dieu huong": "navigation", "thanh truot": "slider", "truot": "slider", "thanh ben": "sidebar",
  "tai len": "upload", "tai tep": "upload", "dang tai": "loading", "cho tai": "loading", "tai": "loading", "mat khau": "password", "dang nhap": "password", "ma xac nhan": "otp", "nhap lieu": "form", "bieu mau": "form", "o nhap": "input",
  "thong bao": "toast", "hop thoai": "modal", "bang gia": "pricing", "gia": "pricing", "danh gia": "testimonials", "nhan xet": "testimonials", "cau hoi": "faq", "hoi dap": "faq",
  "chan trang": "footer", "dau trang": "hero", "gioi thieu": "hero", "so lieu": "stats", "thong ke": "stats", "bieu do": "chart", "lich": "calendar", "so dem": "counter", "dem so": "counter",
  "anh": "image", "hinh anh": "image", "hinh": "image", "bo suu tap": "gallery", "phat sang": "glow", "anh sang": "light", "den": "light", "vien": "border", "hieu ung": "effect", "chuyen dong": "motion",
  "the cao": "scratch", "lat": "flip", "cuc quang": "aurora", "song": "wave", "hat": "particles", "luoi": "grid", "qua cau": "globe", "trai dat": "globe", "am nhac": "music", "nhac": "music",
  "du lich": "travel", "ca nhan": "portfolio", "ho so": "portfolio", "cua hang": "shop", "ban hang": "shop", "may anh": "camera", "ca phe": "coffee", "yeu thich": "like", "trai tim": "heart", "sang toi": "theme", "giao dien toi": "theme", "san pham": "product", "gia su": "tutor",
};
/** Short words that only mean something with their accent on. */
const ACCENTED: Record<string, string> = { "thẻ": "card", "tẻ": "card", "nốt": "note", "đèn": "lamp light" };
const PHRASES = Object.keys(VIETNAMESE).sort((a, b) => b.length - a.length);

/** They say nothing about which one, so they never rule anything out. */
const FILLER = new Set("a an and for of on in to with the my some that is it cool nice react component components ui css effect effects animation animated animations animate section sections template templates page mot cai co cho dep hay va voi nhung cac khi trang web".split(" "));

function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row;
    row = next;
  }
  return row[b.length];
}

type Indexed<T> = { item: T; whole: string; name: string[]; labels: string[]; tags: string[]; text: string[] };

const singular = (word: string) => (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word);

/** `whole` words only for synonyms: "plans" should not bring up planets. */
function rate(doc: Indexed<unknown>, term: string, whole: boolean) {
  const one = singular(term);
  const same = (word: string) => word === term || singular(word) === one;
  if (doc.name.some(same)) return 12;
  if (doc.tags.some(same)) return 8;
  if (!whole && term.length > 1 && doc.name.some((word) => word.startsWith(one))) return 8;
  if (doc.labels.some(same)) return 7;
  if (!whole && term.length > 2 && doc.whole.includes(one)) return 5;
  if (!whole && term.length > 1 && doc.tags.some((word) => word.startsWith(one))) return 5;
  if (doc.text.some(same)) return 3;
  return !whole && term.length > 2 && doc.text.some((word) => word.startsWith(one)) ? 2 : 0;
}

export function createSearch<T>(items: readonly T[], describe: (item: T) => SearchDoc) {
  const docs: Indexed<T>[] = items.map((item) => {
    const doc = describe(item);
    const name = words(doc.name);
    return { item, whole: name.join(""), name, labels: doc.labels.flatMap(words), tags: doc.tags.flatMap(words), text: words(doc.text) };
  });
  const vocabulary = new Set(docs.flatMap((doc) => [...doc.name, ...doc.tags, ...doc.labels, ...doc.text]));
  for (const row of SAME) for (const word of row) vocabulary.add(word);

  /** Every way to read one typed word, with how much each is worth. */
  function readings(word: string, last: boolean) {
    const terms = new Map([[word, 1]]);
    const spread = (term: string, worth: number) => {
      for (const row of SAME) if (row.includes(term) || row.includes(singular(term))) for (const other of row) terms.set(other, Math.max(terms.get(other) ?? 0, worth));
    };
    spread(word, 0.55);
    const known = [...vocabulary].some((other) => other === word || singular(other) === singular(word) || (last && word.length > 1 && other.startsWith(word)));
    if (!known && word.length > 3) {
      const limit = word.length > 6 ? 2 : 1;
      let best = limit + 1;
      let near: string[] = [];
      for (const other of vocabulary) {
        if (other.length < 4) continue;
        const d = distance(word, other, limit);
        if (d < best) [best, near] = [d, [other]];
        else if (d === best && d <= limit) near.push(other);
      }
      for (const term of near) {
        terms.set(term, 0.8);
        spread(term, 0.4);
      }
    }
    return terms;
  }

  return (query: string): SearchResult<T> => {
    const typed = query.trim().toLowerCase().normalize("NFC");
    if (!typed) return { hits: [...items], close: false };

    let text = ` ${typed.split(/\s+/).map((word) => ACCENTED[word] ?? word).join(" ")} `;
    text = ` ${words(text).join(" ")} `;
    const vietnamese: string[] = [];
    for (const phrase of PHRASES) {
      // one-word entries that are also English ("song", "bam") keep their English reading as well
      while (text.includes(` ${phrase} `)) {
        const english = VIETNAMESE[phrase];
        vietnamese.push(vocabulary.has(phrase) && typed === fold(typed) ? `${phrase}|${english}` : english);
        text = text.replace(` ${phrase} `, " ");
      }
    }
    const all = [...text.trim().split(/\s+/).filter(Boolean), ...vietnamese];
    const real = all.filter((word) => !FILLER.has(word));
    const asked = (real.length ? real : all).map((word, i, list) => {
      const merged = new Map<string, number>();
      for (const part of word.split("|")) for (const [term, worth] of readings(part, i === list.length - 1)) merged.set(term, Math.max(merged.get(term) ?? 0, worth));
      return merged;
    });

    const joined = words(typed).join("");
    const rated = docs
      .map((doc, order) => {
        let score = 0;
        let matched = 0;
        for (const terms of asked) {
          let best = 0;
          for (const [term, worth] of terms) best = Math.max(best, rate(doc, term, worth < 0.8) * worth);
          if (best) matched += 1;
          score += best;
        }
        if (doc.whole === joined) score += 40;
        else if (doc.whole.startsWith(joined)) score += 15;
        return { item: doc.item, score, matched, order };
      })
      .filter((entry) => entry.matched > 0);
    const full = rated.filter((entry) => entry.matched === asked.length);
    const pool = full.length ? full : rated.filter((entry) => entry.score >= 3);
    const top = Math.max(0, ...pool.map((entry) => entry.score));
    return {
      hits: pool
        .filter((entry) => entry.score >= top * 0.2)
        .sort((a, b) => b.matched - a.matched || b.score - a.score || a.order - b.order)
        .map((entry) => entry.item),
      close: !full.length && pool.length > 0,
    };
  };
}
