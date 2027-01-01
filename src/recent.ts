/** Latest entry for each name, newest first. */
export function recent<T extends { date: string }>(items: T[], name: (t: T) => string, n = 4): T[] {
  const seen = new Map<string, T>();
  for (const item of [...items].sort((a, b) => b.date.localeCompare(a.date))) {
    if (!seen.has(name(item))) seen.set(name(item), item);
  }
  return [...seen.values()].slice(0, n);
}
