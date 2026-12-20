export const units = [
  "ml",
  "mg",
  "tablet",
  "damla",
  "kapsül",
  "puf",
  "fitil",
  "ölçek",
  "g",
  "µg",
  "adet",
] as const;
export type Person = { id: string; name: string; face: number; photo?: string };
export type Dose = {
  id: string;
  member: string;
  med: string;
  amount: string;
  unit: string;
  time: number;
  form: string;
  strength: string;
  note: string;
  by: string;
};
export type Log = { people: Person[]; doses: Dose[]; version: number };
export const initial: Log = {
  people: [
    { id: "a", name: "Anne", face: 0 },
    { id: "b", name: "Baba", face: 1 },
  ],
  doses: [],
  version: 0,
};
export const norm = (s: string) =>
  s.trim().toLocaleLowerCase("tr-TR").replace(/\s+/g, " ");
export const validAmount = (s: string) =>
  /^\d{1,6}([.,]\d{1,4})?$/.test(s) && Number(s.replace(",", ".")) > 0;
export const validPair = (amount: string, unit: string) =>
  (amount === "" && unit === "") ||
  (validAmount(amount) && units.some((u) => u === unit));
export type Lang = "tr" | "nb" | "en";
export const locales = { tr: "tr-TR", nb: "nb-NO", en: "en-GB" };
export const roles = {
  tr: ["Anne", "Baba"],
  nb: ["Mamma", "Pappa"],
  en: ["Mom", "Dad"],
};
export function display(p: Person, lang: Lang) {
  const idx = p.id === "a" ? 0 : p.id === "b" ? 1 : -1;
  return idx >= 0 && p.name === roles.tr[idx] ? roles[lang][idx] : p.name;
}
const numberMap: Record<string, string> = {};
for (const list of [
  "yarım bir iki üç dört beş altı yedi sekiz dokuz on",
  "half one two three four five six seven eight nine ten",
  "halv en to tre fire fem seks sju åtte ni ti",
]) {
  list.split(" ").forEach((k, i) => (numberMap[k] = i ? String(i) : "0,5"));
}
Object.assign(numberMap, { ett: "1", én: "1", syv: "7" });
const unitMap: Record<string, string> = {};
[
  "ml mililitre milliliter milliliters millilitres millilitre",
  "mg miligram milligram milligrams",
  "tablet tablets tablett tabletter",
  "damla drop drops dråpe dråper",
  "kapsül capsule capsules kapsel kapsler",
  "puf puff puffs",
  "fitil suppository stikkpille",
  "ölçek scoop scoops måleskje",
  "g gram grams",
  "µg mikrogram microgram micrograms",
  "adet tane piece pieces stk",
].forEach((line, i) => line.split(" ").forEach((k) => (unitMap[k] = units[i])));
const tokens = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("i̇", "i")
    .replaceAll("ı", "i")
    .replace(/[’']/gu, "");
const quantity = new RegExp(
  "(?:^|\\s)(\\d+(?:[.,]\\d+)?|" +
    Object.keys(numberMap).join("|") +
    ")\\s*(?:(?:tane|adet|stk)\\s+)?(" +
    Object.keys(unitMap).join("|") +
    ")(?=\\s|$)",
  "iu",
);
const ambiguous = new Set(
  [
    ...Object.keys(numberMap),
    "sıfır",
    "buçuk",
    "virgül",
    "nokta",
    "yirmi",
    "otuz",
    "kırk",
    "elli",
    "altmış",
    "yetmiş",
    "seksen",
    "doksan",
    "yüz",
    "bin",
    "point",
    "twenty",
    "twelve",
    "elleve",
    "tolv",
    "saat",
    "önce",
    "ago",
    "siden",
    "yesterday",
    "dün",
    "bugün",
    "sabah",
    "akşam",
    "morning",
    "tonight",
    "i går",
    "kveld",
    "klokka",
    "klokken",
    "at",
    "yesterday",
    "and",
    "ve",
    "og",
    "aldım",
    "ilaç",
    "ilac",
    "medicine",
    "medisin",
    "now",
    "şimdi",
    "vermedim",
    "almadı",
    "not",
    "ikke",
    ...Object.keys(unitMap),
  ].map(tokens),
);
export function suggestion(s: string, recent: string[] = []) {
  const key = tokens(s.trim());
  if (["parası", "paraset", "para set"].map(tokens).includes(key))
    return "Paracet";
  return recent.find((m) => tokens(m) === key && norm(m) !== norm(s)) || "";
}
export type Parsed = {
  member?: string;
  med: string;
  amount: string;
  unit: string;
  time?: number;
};
export function parseVoice(
  input: string,
  people: Person[],
  now = new Date(),
): Parsed | null {
  let rest = input
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/^(?:i gave|jeg ga|gave|ga) /iu, "")
    .trim();
  let member: string | undefined;
  const list = people
    .flatMap((p) =>
      [
        ...new Set([
          p.name,
          ...Object.keys(roles).map((l) => display(p, l as Lang)),
        ]),
      ].map((name) => ({ name, id: p.id })),
    )
    .sort((a, b) => b.name.length - a.name.length);
  for (const { name, id } of list) {
    if (tokens(rest.slice(0, name.length)) !== tokens(name)) continue;
    const tail = rest.slice(name.length);
    const suffix = tail.match(/^(?:['’]?(?:ya|ye|a|e))?(?:[, ]+|$)/iu);
    if (!suffix) continue;
    if (
      list.some(
        (other) => other.id !== id && tokens(other.name) === tokens(name),
      )
    )
      return null;
    member = id;
    rest = tail.slice(suffix[0].length);
    break;
  }
  rest = rest
    .replace(/^(?:took|got|had|fikk|tok|aldı|içti)\s+/iu, "")
    .replace(
      /\s+(?:verdim|aldım|aldı|içti|kullandım|içtim|verildi|aldik|aldık)$/iu,
      "",
    )
    .trim();
  let time: number | undefined,
    invalid = false;
  rest = rest.replace(
    /(?:^|\s)(?:yarım saat önce|half an hour ago|for en halv time siden|(?:for )?(\d{1,3}) (dakika önce|saat önce|minutes? ago|hours? ago|minutter siden|timer siden))(?=$|[ ,])/giu,
    (_, n, u) => {
      if (time !== undefined) invalid = true;
      const minutes = n
        ? Number(n) * (/saat|hour|timer/i.test(u) ? 60 : 1)
        : 30;
      if (!minutes || minutes > 1440) invalid = true;
      time = now.getTime() - minutes * 60000;
      return " ";
    },
  );
  rest = rest.replace(
    /(?:^|\s)(?:(sabah|akşam|gece)\s+)?(?:saat\s+|at\s+|klokka\s+|klokken\s+|kl\.\s*)(\d{1,2})(?:[:.](\d{2}))?(?:['’]?(?:de|da|te|ta)|\s*(am|pm))?(?=$|[ ,])/giu,
    (_, period, h, m, ap) => {
      if (time !== undefined) invalid = true;
      period = period?.toLocaleLowerCase("tr");
      ap = ap?.toLowerCase();
      let hour = Number(h);
      if ((ap || period) && hour > 12) invalid = true;
      if (ap === "pm" || period === "akşam") hour = (hour % 12) + 12;
      if (ap === "am" || period === "gece") hour = hour % 12;
      if ((ap || period) && Number(h) === 0) invalid = true;
      const date = new Date(now);
      date.setHours(hour, Number(m || 0), 0, 0);
      if (
        hour > 23 ||
        Number(m || 0) > 59 ||
        date.getHours() !== hour ||
        date > now
      )
        invalid = true;
      time = date.getTime();
      return " ";
    },
  );
  let amount = "",
    unit = "";
  rest = rest
    .replace(/,\s+/g, " ")
    .replace(quantity, (_, n, u) => {
      amount =
        numberMap[n.toLocaleLowerCase("tr")] ||
        numberMap[n.toLowerCase()] ||
        n.replace(".", ",");
      unit =
        unitMap[u.toLocaleLowerCase("tr")] || unitMap[u.toLowerCase()] || "";
      return " ";
    })
    .trim()
    .replace(/\s+/g, " ");
  if (!member && rest.includes(" ") && !suggestion(rest)) return null;
  if (
    invalid ||
    !validPair(amount, unit) ||
    !rest ||
    rest.length > 90 ||
    !/^[\p{L}][\p{L} -]*$/u.test(rest) ||
    rest.split(" ").length > 4 ||
    rest.split(/[ -]+/).some((w) => ambiguous.has(tokens(w)))
  )
    return null;
  return { member, med: rest, amount, unit, time };
}
export type Mutation = {
  action: string;
  person?: Person;
  id?: string;
  dose?: Dose;
  version: number;
};
export function update(
  log: Log,
  { action, person: p, dose: d, id: key, version }: Mutation,
): Log | string {
  if (log.version !== version) return "conflict";
  let { people, doses } = log;
  if (action === "person" && p) {
    if (
      people.some(
        (x) =>
          x.id !== p.id &&
          (["tr", "nb", "en"] as Lang[]).some(
            (l) => norm(display(x, l)) === norm(display(p, l)),
          ),
      )
    )
      return "taken";
    people = people.some((x) => x.id === p.id)
      ? people.map((x) => (x.id === p.id ? p : x))
      : [...people, p];
  } else if (action === "remove" && key) {
    if (doses.some((x) => x.member === key)) return "hasHistory";
    people = people.filter((x) => x.id !== key);
  } else if (action === "delete" && key) {
    doses = doses.filter((x) => x.id !== key);
  } else if ((action === "record" || action === "edit") && d) {
    if (!people.some((x) => x.id === d.member)) return "pick";
    if (doses.some((x) => x.id === d.id) !== (action === "edit"))
      return "conflict";
    if (!d.med.trim() || !validPair(d.amount, d.unit)) return "invalidAmount";
    if (d.time > Date.now() + 120000 || !Number.isFinite(d.time))
      return "invalidTime";
    if (
      doses.some(
        (x) =>
          x.id !== d.id &&
          x.member === d.member &&
          norm(x.med) === norm(d.med) &&
          Math.floor(x.time / 60000) === Math.floor(d.time / 60000),
      )
    )
      return "duplicate";
    doses = [d, ...doses.filter((x) => x.id !== d.id)].sort(
      (a, b) => b.time - a.time,
    );
  } else return "failed";
  return { people, doses, version: version + 1 };
}
