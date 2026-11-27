/** A date written as YYYY-MM-DD, in words. Anything else is shown as it is. */
export function formatDate(value: string, locale: string): string {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(locale, { dateStyle: 'long' });
}
