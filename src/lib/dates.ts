/** The year, month (1 to 12) and day of a date written as YYYY-MM-DD, if it is a real day. */
export function readDay(text: string | undefined): { year: number; month: number; day: number } | undefined {
  const parts = /^([1-9]\d{3})-(\d{2})-(\d{2})$/.exec(text ?? '');
  if (!parts) return;
  const [year, month, day] = parts.slice(1).map(Number);
  // A day that does not exist, like 30 February, would move to another month.
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return;
  return { year, month, day };
}

/** True for a real day written as YYYY-MM-DD. */
export const isDay = (text: string | undefined) => readDay(text) !== undefined;

// Building a date formatter is slow, so one is kept per language.
const formatters = new Map<string, Intl.DateTimeFormat>();

/** A date written as YYYY-MM-DD, in words. Anything else is shown as it is. */
export function formatDate(value: string, locale: string): string {
  const day = readDay(value);
  if (!day) return value;
  let format = formatters.get(locale);
  if (!format) formatters.set(locale, (format = new Intl.DateTimeFormat(locale, { dateStyle: 'long' })));
  return format.format(new Date(day.year, day.month - 1, day.day));
}

/** Today on this device, written as YYYY-MM-DD. */
export function today(): string {
  return dayOf(new Date());
}

/** The day of a moment on this device, written as YYYY-MM-DD. */
export function dayOf(moment: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${moment.getFullYear()}-${two(moment.getMonth() + 1)}-${two(moment.getDate())}`;
}
