/**
 * Romanian formatting. Plural forms come from Intl.PluralRules('ro'), never from hand-written rules.
 *   Counts follow the grammar: 1 bilet, 5 bilete, 20 de bilete, 500 de bilete.
 *   Prices follow the retail convention (docs/AUDIT-COPY.md): 1 leu, 2 lei, 20 lei, 539 lei, 1,50 lei.
 * CLDR categories for ro: one (1), few (0, 2–19, x01–x19, any fraction), other (the rest: needs "de").
 */
const LOCALE = "ro";

export type RoForms = { one: string; few: string; other: string };

const rules = new Map<number, Intl.PluralRules>();
function ruleFor(fractionDigits: number): Intl.PluralRules {
  let r = rules.get(fractionDigits);
  if (!r) {
    r = new Intl.PluralRules(LOCALE, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });
    rules.set(fractionDigits, r);
  }
  return r;
}

/** Picks the Romanian word form for a quantity. `fractionDigits` is how many decimals the number is shown with. */
export function plural(n: number, forms: RoForms, fractionDigits = 0): string {
  const category = ruleFor(fractionDigits).select(n);
  return category === "one" ? forms.one : category === "few" ? forms.few : forms.other;
}

/** Price labels: "lei" without "de" at any value (retail convention, docs/AUDIT-COPY.md). */
const LEI: RoForms = { one: "leu", few: "lei", other: "lei" };
const BILETE: RoForms = { one: "bilet", few: "bilete", other: "de bilete" };

function fractionDigitsOf(value: number, forceDecimals: boolean): number {
  if (forceDecimals) return 2;
  return Number.isInteger(value) ? 0 : 2;
}

/** The number only, grouped the Romanian way ("1.886"). */
export function num(n: number, fractionDigits = 0): string {
  return n.toLocaleString("ro-RO", { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });
}

/** An amount in bani as a price label: "1 leu", "239 lei", "12,50 lei". */
export function lei(bani: number, opts: { decimals?: boolean } = {}): string {
  const value = bani / 100;
  const digits = fractionDigitsOf(value, !!opts.decimals);
  return `${num(value, digits)} ${plural(value, LEI, digits)}`;
}

/** Suffix for animated amounts (NumberFlow): " leu" or " lei", by the same rules as lei(). */
export function leiSuffix(leiValue: number): string {
  const digits = fractionDigitsOf(leiValue, false);
  return ` ${plural(leiValue, LEI, digits)}`;
}

/** "1 bilet", "5 bilete", "20 de bilete". */
export function bilete(n: number): string {
  return `${num(n)} ${plural(n, BILETE)}`;
}

/** Any count with its noun: count(1, "rulare", "rulări") → "1 rulare"; 5 → "5 rulări"; 20 → "20 de rulări". */
export function count(n: number, one: string, many: string, fractionDigits = 0): string {
  return `${num(n, fractionDigits)} ${plural(n, { one, few: many, other: `de ${many}` }, fractionDigits)}`;
}

const MONTHS = ["ian.", "feb.", "mar.", "apr.", "mai", "iun.", "iul.", "aug.", "sept.", "oct.", "nov.", "dec."];
export function dateRange(from: string, to: string): string {
  const [, m1, d1] = from.split("-").map(Number);
  const [, m2, d2] = to.split("-").map(Number);
  if (from === to) return `${d1} ${MONTHS[m1! - 1]}`;
  return m1 === m2 ? `${d1}–${d2} ${MONTHS[m2! - 1]}` : `${d1} ${MONTHS[m1! - 1]} – ${d2} ${MONTHS[m2! - 1]}`;
}

export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m! - 1]}`;
}

/** "329–389 lei"; a single price when both ends are equal. */
export function priceRange(minBani: number, maxBani: number): string {
  if (minBani === maxBani) return lei(minBani);
  return `${num(minBani / 100)}–${lei(maxBani)}`;
}

/** "01:59:42", "04:58", "00:05" */
const MONTHS_RO = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
/** "30 noiembrie, 19:00", in Romania's time. */
export function dayTime(ms: number): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Bucharest", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return `${Number(p.day)} ${MONTHS_RO[Number(p.month) - 1]}, ${p.hour}:${p.minute}`;
}

/** "1:25", "9:58", "1:02:05": a time left, without the leading zero (the reservation and the turn in the queue). */
export function shortClock(ms: number): string {
  return clock(ms).replace(/^0(?=\d)/, "");
}

export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const two = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${two(h)}:${two(m)}:${two(sec)}` : `${two(m)}:${two(sec)}`;
}

/** Days of a pass, from the first day to the last, both included. */
export function passDays(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
}

/** "Abonament 5 zile": a festival's pass, the same on the normal sale and on a drop. */
export function passLabel(from: string, to: string): string {
  const days = passDays(from, to);
  return `Abonament ${days} ${plural(days, { one: "zi", few: "zile", other: "de zile" })}`;
}

/**
 * What a festival ticket covers, as the catalog sells it: the whole festival ("Abonament 5 zile")
 * or one evening of it (STARDUST, "o seară" in docs/01). The same on the normal sale and on a drop.
 */
export function festivalTicketSpan(e: { unit?: string; startDate: string; endDate: string }): string {
  return e.unit === "per_person_evening" ? "O seară, la alegere" : passLabel(e.startDate, e.endDate);
}

/**
 * What a ticket is called to the fan: "Acces general" at a festival, the phase's name elsewhere ("Bilet pe zi").
 * A drop sells the same ticket at another price, so it is called the same (its name stays in Studio).
 */
export function ticketTypeName(e: { kind: string; current?: { name: string } | null }): string {
  return e.kind === "festival" ? "Acces general" : (e.current?.name ?? "Bilet");
}

/** A festival minute as a clock: 1290 → "21:30", 1470 (after midnight) → "00:30". */
export function festivalClock(minute: number): string {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
