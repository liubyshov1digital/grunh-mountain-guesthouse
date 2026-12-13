export function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function rangeHasBooked(start: Date, end: Date, booked: Set<string>) {
  for (const day = new Date(start); day < end; day.setDate(day.getDate() + 1)) {
    if (booked.has(dateKey(day))) return true;
  }
  return false;
}

export function quoteStay(start: Date | null, end: Date | null, nightlyPrice: number) {
  if (!start || !end) return { nights: 0, total: 0 };
  const utcDay = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const nights = Math.max(0, Math.round((utcDay(end) - utcDay(start)) / 86400000));
  return { nights, total: nights * nightlyPrice };
}
