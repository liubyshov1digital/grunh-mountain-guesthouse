import { stayNights, stayTotal, canStay } from './rental-rules.js'
// Бронювання — як у мініапці: дотик — заїзд, другий дотик — виїзд, між ними скляна смуга. Бронюється лише весь дім,
// тож ніч вільна, тільки якщо в ній немає жодної підтвердженої броні чи блокування (сайт, Telegram, Booking.com, Airbnb).
// Demo availability and non-submitting preview sheet; no external booking API is called.
import { HOUSE, CONTACT, TG_BOT, TURNSTILE_KEY } from './config.js'
import { el, icon, add, diff, wd, MONTHS, WD, dm, dms, range, nightsW, guestsW, money, todayKyiv } from './util.js'

const T = todayKyiv()
const MAXM = 12
const S = { from: null, to: null, hover: null, off: 0, taken: new Map(), err: false,
  people: 6, arrival: '', extras: new Set(), name: '', contact: '', email: '', note: '', opened: 0 }
// пошта обовʼязкова (11.12): туди — квиток після підтвердження. Остаточно перевіряє сервер мініапки
const okMail = (s) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(String(s).trim())
const twoUp = matchMedia('(min-width: 900px)')

let toast = () => {}

const free = (d) => !(S.taken.get(d) > 0)
const okNight = (d) => d >= T && free(d)
const okRange = (a, b) => canStay(a, b, T, S.taken)
const nights = () => stayNights(S.from, S.to)
const total = () => stayTotal(S.from, S.to, HOUSE.whole)

// ══════════ календар ══════════
let panel, monthsEl, prevB, nextB, titleB, subB, clearB, nextStep, legend
const days = []

export function initBooking(node, opts) {
  panel = node; toast = opts.toast
  prevB = el('button.round', { type: 'button', 'aria-label': 'Попередній місяць', on: { click: () => shift(-1) } }, icon('back'))
  nextB = el('button.round', { type: 'button', 'aria-label': 'Наступний місяць', on: { click: () => shift(1) } }, icon('next'))
  monthsEl = el('div.cal-months')
  legend = el('p.legend')
  titleB = el('b.bar-t'); subB = el('span.bar-s')
  clearB = el('button.clear', { type: 'button', 'aria-label': 'Скинути дати', on: { click: () => { S.from = S.to = null; paint(); bar() } } }, icon('close'))
  nextStep = el('button.btn', { type: 'button', on: { click: openSheet } }, 'Далі', icon('next'))
  panel.replaceChildren(el('div.cal-nav', null, prevB, nextB), monthsEl, legend,
    el('div.cal-bar', null, el('div.bar-x', null, titleB, subB), clearB, nextStep))
  render(); bar()
  twoUp.addEventListener('change', render)
  // свайп убік — інший місяць (угору-вниз — інший екран сайту, це робить deck.js)
  let sx = 0, sy = 0
  monthsEl.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY }, { passive: true })
  monthsEl.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) shift(dx < 0 ? 1 : -1)
  }, { passive: true })
  monthsEl.addEventListener('click', (e) => { const b = e.target.closest('.day'); if (b && !b.disabled) pick(b.dataset.d) })
  monthsEl.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return
    const d = e.target.closest('.day')?.dataset.d ?? null
    if (d !== S.hover) { S.hover = d; if (S.from && !S.to) paint() }
  })
  monthsEl.addEventListener('pointerleave', () => { S.hover = null; if (S.from && !S.to) paint() })
  load()
  setupSheet()
}

const per = () => 1 // один місяць і на ПК: календар у трьох колонках сітки (начерк власника 09.12)
function shift(k) {
  const o = Math.max(0, Math.min(MAXM - per(), S.off + k * 1))
  if (o === S.off) return
  S.off = o; render()
}

function render() {
  S.off = Math.min(S.off, MAXM - per())
  const [y0, m0] = T.split('-').map(Number)
  days.length = 0
  const mons = []
  for (let k = 0; k < per(); k++) {
    const idx = m0 - 1 + S.off + k
    const y = y0 + Math.floor(idx / 12), m = idx % 12
    const first = `${y}-${String(m + 1).padStart(2, '0')}-01`
    const len = diff(first, add(first, 40).slice(0, 8) + '01')
    const grid = el('div.grid', { role: 'grid' })
    for (let i = 0; i < wd(first); i++) grid.append(el('span.pad'))
    for (let i = 0; i < len; i++) {
      const d = add(first, i)
      const b = el('button.day', { type: 'button', 'data-d': d, 'aria-label': dm(d) }, el('span.n', null, String(i + 1)), el('em.tip'))
      if (wd(d) === 0 || i === 0) b.classList.add('rs')
      if (wd(d) === 6 || i === len - 1) b.classList.add('re')
      if (d === T) b.classList.add('today')
      days.push(b); grid.append(b)
    }
    mons.push(el('section.mon', null, el('h3.mon-t', null, el('b', null, MONTHS[m]), ` ${y}`),
      el('div.wdays', null, WD.map((w, i) => el(`span${i > 4 ? '.we' : ''}`, null, w))), grid))
  }
  monthsEl.style.setProperty('--m', String(per()))
  monthsEl.replaceChildren(...mons)
  prevB.disabled = S.off === 0
  nextB.disabled = S.off >= MAXM - per()
  paint()
}

function paint() {
  const picking = S.from && !S.to
  const end = S.to ?? (picking && S.hover && S.hover > S.from && okRange(S.from, S.hover) ? S.hover : null)
  for (const b of days) {
    const d = b.dataset.d, past = d < T, ok = okNight(d)
    const can = picking && d > S.from && okRange(S.from, d)
    const c = b.classList
    c.toggle('past', past)
    c.toggle('full', !past && !ok && !can)
    c.toggle('no', !!picking && d > S.from && !can)
    c.toggle('in', d === S.from)
    c.toggle('hasend', !!end && d === S.from)
    c.toggle('out', !!end && d === end)
    c.toggle('mid', !!end && d > S.from && d < end)
    c.toggle('pre', !S.to && !!end && d >= S.from && d <= end)
    b.disabled = past
    b.setAttribute('aria-pressed', d === S.from || d === S.to ? 'true' : 'false')
    b.setAttribute('aria-label', `${dm(d)}${!past && !ok && !can ? ', зайнято' : ''}`)
    b.querySelector('.tip').textContent = end && d === end ? nightsW(diff(S.from, end)) : ''
  }
  legend.replaceChildren(...[el('span.lg.lg-full', null, 'зайнято · демо'), el('span.lg.lg-sel', null, 'ваші ночі'),
    S.err ? el('span.lg.lg-warn', null, 'зайнятість не оновилась — Василь перевірить дати сам') : null].filter(Boolean))
}

function pick(d) {
  if (!S.from || S.to) {
    if (!okNight(d)) return deny('Цієї ночі дім зайнятий')
    S.from = d; S.to = null
  } else if (d === S.from) {
    S.from = null
  } else if (d < S.from) {
    if (!okNight(d)) return deny('Цієї ночі дім зайнятий')
    S.from = d
  } else if (okRange(S.from, d)) {
    S.to = d
  } else {
    if (!okNight(d)) return deny('Між датами є зайняті ночі')
    toast('Між датами є зайняті ночі — почнемо з цього дня'); S.from = d
  }
  paint(); bar()
}
function deny(msg) {
  toast(msg)
  panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake')
}

function bar() {
  clearB.hidden = !S.from
  nextStep.disabled = !(S.from && S.to)
  if (!S.from) { titleB.textContent = 'Коли заїжджаєте?'; subB.textContent = `Весь дім · від ${money(HOUSE.whole)} за ніч` }
  else if (!S.to) { titleB.textContent = `${dm(S.from)} → …`; subB.textContent = 'Тепер — день виїзду' }
  else { titleB.textContent = range(S.from, S.to); subB.textContent = `${nightsW(nights())} · ≈ ${money(total())}` }
}

function load() {
 const [year, month] = T.split('-').map(Number)
 const isoDay = (offset, day) => new Date(Date.UTC(year, month - 1 + offset, day)).toISOString().slice(0, 10)
 for (const [offset, day] of [[0,19],[0,20],[0,26],[0,27],[0,31],[1,1],[1,2],[1,9],[1,10]]) {
  const d = isoDay(offset, day)
  if (+d.slice(-2) === day) S.taken.set(d, HOUSE.rooms)
 }
 S.err = false; paint(); bar()
}
function markBusy(list) {
  for (const b of list) {
    if (typeof b?.from !== 'string' || typeof b?.to !== 'string') continue
    for (let d = b.from, k = 0; d < b.to && k < 400; d = add(d, 1), k++) S.taken.set(d, (S.taken.get(d) ?? 0) + Math.max(1, Number(b.rooms) || HOUSE.rooms))
  }
}


let sheet, body, lastFocus
function setupSheet() {
 sheet = document.getElementById('sheet'); body = document.getElementById('sh-body')
 sheet.hidden = true
 sheet.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet() })
 addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet() })
}
function closeSheet() {
 sheet.classList.remove('open'); document.documentElement.classList.remove('sheet-open')
 setTimeout(() => { if (!sheet.classList.contains('open')) sheet.hidden = true }, 380)
 lastFocus?.focus({preventScroll:true})
}
function openSheet() {
 if (!S.from || !S.to) return
 lastFocus = document.activeElement
 body.replaceChildren(
  el('section.sum', null,
   el('p.sum-d',null,range(S.from,S.to)),
   el('p.sum-m',null,`${nightsW(nights())} · весь дім · до ${HOUSE.maxPeople} гостей`),
   el('p.sum-h',null,`Заїзд з ${HOUSE.checkin} · виїзд до ${HOUSE.checkout}`),
   el('div.sum-r',null,el('b.sum-p',null,money(total())))
  ),
  el('p.txt',null,'Це демонстрація бронювання вигаданого будинку. Заявки не надсилаються. Для справжнього бронювання потрібні контакти господаря.'),
  el('button.btn.wide', {type:'button',on:{click:closeSheet}}, 'Повернутися до календаря')
 )
 sheet.hidden=false; document.documentElement.classList.add('sheet-open')
 requestAnimationFrame(()=>requestAnimationFrame(()=>sheet.classList.add('open')))
 sheet.querySelector('[data-close]')?.focus({preventScroll:true})
}
