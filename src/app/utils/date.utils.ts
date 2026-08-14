// Canonical conversions between a "YYYY-MM-DD" day key (the wire format every
// KairAccess date field uses) and a JavaScript `Date`.
//
// THE RULE, and the reason this file exists: a day key is a CALENDAR DAY, not
// an instant. The only `Date` that represents a calendar day without lying is
// LOCAL MIDNIGHT of that day, because that is the one whose `getFullYear()` /
// `getMonth()` / `getDate()` -- the fields Angular Material's `DateAdapter`
// reads to format, to compare, and to run `matDatepickerMin`/`Max` -- name the
// intended day.
//
// Two idioms produce a Date that names the WRONG day, and both had shipped:
//
//   `new Date('2026-08-09')`     -> the ES spec parses a bare date-only string
//                                   as UTC midnight. West of UTC that instant
//                                   is the PREVIOUS local day, so a datepicker
//                                   seeded with a day-key string rendered
//                                   yesterday and tripped its own `min`.
//   `date.toISOString().slice(0,10)` -> converts local midnight back through
//                                   UTC. East of UTC that lands on the previous
//                                   UTC day, so a picked date was sent to the
//                                   API one day early.
//
// The two bugs point in OPPOSITE directions, which is exactly why neither was
// noticed from a single timezone. Use `fromDateKey`/`toDateKey` and neither is
// expressible.
//
// Deliberately NOT offset arithmetic (`getTime() - getTimezoneOffset()*60000`).
// That produces a Date whose local fields are wrong BY DESIGN, so every
// downstream reader needs the same compensating error applied -- and the one
// reader that cannot be reached, the datepicker's own display formatter, is
// what rendered "yesterday" in the user's face.

// "YYYY-MM-DD" for a Date, from LOCAL date parts. These keys sort
// lexicographically in the same order as the calendar days they name, which is
// what lets range checks be plain string comparisons.
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Today's day key in the BROWSER's timezone.
export function todayDateKey(): string {
  return toDateKey(new Date());
}

// Inverse of `toDateKey`: the Date at LOCAL midnight of the given day key.
//
// Built from numeric parts via `new Date(y, m, d)` rather than by parsing a
// string, so it can never fall back on the engine's date-string parsing rules
// (which is where the UTC-midnight surprise comes from). Returns an invalid
// Date for a malformed key, matching `DateAdapter.invalid()` semantics, so a
// bad value fails a validator instead of silently becoming "now".
export function fromDateKey(key: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key ?? '');
  if (!match) return new Date(NaN);
  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

// Today at LOCAL midnight -- the correct seed for any datepicker that defaults
// to "today", and the correct `min` for any that may not go into the past.
export function todayLocalDate(): Date {
  return fromDateKey(todayDateKey());
}
