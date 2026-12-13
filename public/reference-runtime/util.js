// Дрібні помічники (з мініапки tg-app/public/js/util.js): дати рядками 'YYYY-MM-DD' без часових поясів, відмінки, гроші, DOM без innerHTML.
export const DAY = 86400000
export const parse = (s) => new Date(`${s}T00:00:00Z`)
export const iso = (d) => d.toISOString().slice(0, 10)
export const add = (s, n) => iso(new Date(parse(s).getTime() + n * DAY))
export const diff = (a, b) => Math.round((parse(b) - parse(a)) / DAY)
export const wd = (s) => (parse(s).getUTCDay() + 6) % 7 // пн = 0
export const todayKyiv = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date())

export const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень']
const GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня']
const GEN_S = ['січ', 'лют', 'бер', 'квіт', 'трав', 'черв', 'лип', 'серп', 'вер', 'жовт', 'лист', 'груд']
export const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд']

const parts = (s) => s.split('-').map(Number)
export const dm = (s) => { const [, m, d] = parts(s); return `${d} ${GEN[m - 1]}` }
export const dms = (s) => { const [, m, d] = parts(s); return `${d} ${GEN_S[m - 1]}` }
export const range = (a, b) => {
  const [, ma, da] = parts(a), [, mb] = parts(b)
  return ma === mb ? `${da} – ${dm(b)}` : `${dm(a)} – ${dm(b)}`
}
export const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10
  if (a > 10 && a < 20) return many
  if (b === 1) return one
  if (b > 1 && b < 5) return few
  return many
}
export const nightsW = (n) => `${n} ${plural(n, 'ніч', 'ночі', 'ночей')}`
export const guestsW = (n) => `${n} ${plural(n, 'гість', 'гості', 'гостей')}`
export const money = (n) => `${Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ')} ₴`

// el('div.a.b', { on: { click }, css: { '--x': '1' }, 'aria-label': '…' }, ...діти) — текст завжди як текст.
export function el(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.')
  const n = t === 'svg' ? document.createElementNS(NS, 'svg') : document.createElement(t || 'div')
  if (cls.length) n.setAttribute('class', cls.join(' '))
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue
      if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f)
      else if (k === 'css') for (const [p, val] of Object.entries(v)) n.style.setProperty(p, val)
      else if (k === 'value') n.value = v
      else n.setAttribute(k, v === true ? '' : String(v))
    }
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) n.append(c instanceof Node ? c : String(c))
  return n
}

// Іконки — лінійні, 24×24, колір від тексту.
const P = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  out: 'M7 17L17 7M8.5 7H17v8.5',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7',
  phone: 'M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z',
  tg: 'M21 4.5L3.5 11.2l5.6 2 2.1 6.3 3.2-3.6 4.6 3.4L21 4.5zM9.1 13.2l8.4-5.6',
  copy: 'M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9',
  pin: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  ig: 'M7.5 4h9A3.5 3.5 0 0 1 20 7.5v9a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5v-9A3.5 3.5 0 0 1 7.5 4zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM16.8 7.2h.01',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16',
  mic: 'M12 3.5a2.8 2.8 0 0 1 2.8 2.8v5.4a2.8 2.8 0 0 1-5.6 0V6.3A2.8 2.8 0 0 1 12 3.5zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5',
}
const NS = 'http://www.w3.org/2000/svg'
export function icon(name, cls = 'ic') {
  const s = document.createElementNS(NS, 'svg')
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls)
  const p = document.createElementNS(NS, 'path')
  p.setAttribute('d', P[name] ?? ''); s.append(p)
  return s
}
// у статичній розмітці: <svg data-ic="tg"></svg> → лінійна іконка
export function hydrateIcons(root = document) {
  for (const s of root.querySelectorAll('svg[data-ic]')) {
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true')
    s.classList.add('ic')
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', P[s.dataset.ic] ?? ''); s.replaceChildren(p)
  }
}

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
