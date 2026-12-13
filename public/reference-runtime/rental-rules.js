/** Pure date-only rules shared by the reference calendar and its tests. */
export function stayNights(from, to) {
  if (!from || !to) return 0
  return Math.max(0, Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000))
}
export function stayTotal(from, to, nightlyPrice) {
  return stayNights(from, to) * nightlyPrice
}
export function canStay(from, to, today, taken) {
  for (let t = Date.parse(from + 'T00:00:00Z'), end = Date.parse(to + 'T00:00:00Z'); t < end; t += 86400000) {
    const date = new Date(t).toISOString().slice(0, 10)
    if (date < today || taken.get(date) > 0) return false
  }
  return true
}
