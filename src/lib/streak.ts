/** A local calendar day as YYYY-MM-DD. Not toISOString, which would use the UTC day. */
export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const daysBefore = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - n);

/** Days learned in a row. Today is still open, so a streak that reached yesterday is alive. */
export function streak(days: string[], now = new Date()): number {
  const learned = new Set(days);
  let n = learned.has(dateKey(now)) ? 0 : 1;
  const start = n;
  while (learned.has(dateKey(daysBefore(now, n)))) n++;
  return n - start;
}

/** The last seven days, oldest first, ending today. */
export function week(days: string[], now = new Date()) {
  const learned = new Set(days);
  return Array.from({ length: 7 }, (_, i) => {
    const date = daysBefore(now, 6 - i);
    return { key: dateKey(date), date, learned: learned.has(dateKey(date)), today: i === 6 };
  });
}
