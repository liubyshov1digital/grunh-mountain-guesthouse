import { media } from './media.js'
// Колода екранів. Один свайп / один рух колеса / одна клавіша — один екран. Перехід грає сам і стає рівно на місце.
// Гори → Дім і «Про комплекс» → Василь — проліт дрона (який — data-film на нижчому з двох екранів) (кадри на canvas, не <video>: перемотка відео на Windows дає чорні кадри).
// Решта переходів — плавна зміна фону. Без JS сторінка звичайна (CSS), тут нічого не вмикається.
import { FILMS } from './config.js'
import { reduced } from './util.js'

const stage = document.getElementById('stage')
const canvas = document.getElementById('film')
const ctx = canvas.getContext('2d', { alpha: false }) // непрозоре полотно — дешевше складати з рештою сторінки
const scenes = [...document.querySelectorAll('.scene')]
const N = scenes.length
const bgs = Object.fromEntries([...document.querySelectorAll('.bg')].map((b) => [b.dataset.bg, b]))
const goers = [...document.querySelectorAll('[data-go]')]
const subs = new Set()
let pending = null, late = false // жест у кінці переходу не губиться — виконається одразу після нього
let cur = 0, busy = false, zTop = 2, bgNow = 'hero', filmsOk = false

export const current = () => cur
export const onScene = (f) => subs.add(f)
export const bgKey = () => bgNow
const sheetOpen = () => { const c = document.documentElement.classList; return c.contains('sheet-open') || c.contains('menu-open') } // відкрита заявка чи меню — екрани не гортаються
const lite = document.documentElement.classList.contains('lite') // слабкий пристрій (boot.js)
const orient = () => (innerWidth / innerHeight < 0.8 ? 't' : 'w') // те саме, що media="(max-aspect-ratio: 4/5)" у фонах
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// ── фон ──
// фото фонів вантажимо по потребі: поточний екран, сусідні й наступний за ними (не всі 2,4 МБ одразу)
const gotBg = new Set(['hero', 'map'])
export function loadBg(key) {
  const b = bgs[key]
  if (!b || gotBg.has(key)) return
  gotBg.add(key)
  for (const s of b.querySelectorAll('[data-srcset]')) { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset') }
  for (const im of b.querySelectorAll('img[data-src]')) { im.src = im.dataset.src; im.removeAttribute('data-src') }
}
let warmed = false
const neighbours = () => { if (warmed && filmsOk && cur >= 1) want('b', orient()); if (warmed) for (const k of [cur - 1, cur, cur + 1, cur + 2]) if (scenes[k]) loadBg(scenes[k].dataset.bg) }
// шар фону — нагору. Лічильник не росте вище 12: інакше після ~18 переходів фото опинялося над полотном перельоту (z 20)
// і дрон «то летів, то ні»
function lift(b, under) {
  if (zTop > 12) { for (const x of Object.values(bgs)) x.style.zIndex = ''; zTop = 2; if (under && under !== b) under.style.zIndex = String(++zTop) }
  b.style.zIndex = String(++zTop)
}
export function setBg(key, instant = false) {
  if (key === bgNow || !bgs[key]) return
  loadBg(key)
  const b = bgs[key], old = bgs[bgNow]
  bgNow = key
  b.classList.toggle('snap', instant)
  lift(b, old)
  b.classList.add('on')
  const clear = () => { if (bgNow !== key) return; for (const [k, x] of Object.entries(bgs)) if (k !== key) { x.classList.add('snap'); x.classList.remove('on') } }
  if (instant || !old) clear(); else setTimeout(clear, 950)
}

// ── перельоти: кадри вантажимо по черзі (кожен 6-й → 3-й → усі), грає найближчий готовий ──
const films = {}
for (const [key, f] of Object.entries(FILMS)) films[key] = { key, ...f, img: { w: null, t: null }, got: { w: 0, t: 0 } }
const queue = []
let loading = 0
function want(key, o) {
  const f = films[key]
  if (f.img[o]) return
  f.img[o] = new Array(f.n).fill(null)
  const seen = new Set(), order = [0, f.n - 1]
  for (const s of [6, 3, 1]) for (let i = 0; i < f.n; i += s) order.push(i)
  for (const i of order) if (!seen.has(i)) { seen.add(i); queue.push([f, o, i]) }
  pump()
}
function pump() {
  while (loading < 6 && queue.length) {
    const [f, o, i] = queue.shift()
    loading++
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { f.img[o][i] = im; f.got[o]++; canvas.dataset[f.key + "Ready"] = String(ready(f.key, o)); loading--; pump() }) }
    im.onerror = () => { loading--; pump() }
    im.src = media(`/f/${f.key}/${o}/${String(i).padStart(3, '0')}.webp`)
  }
}
// готовий до показу: перший, останній і кожен 6-й кадр (решта догружається вже під час польоту)
function ready(key, o) {
  const f = films[key], arr = f.img[o]
  if (!arr || !arr[0] || !arr[f.n - 1]) return false
  for (let i = 0; i < f.n; i += 6) if (!arr[i]) return false
  return true
}
const waitReady = (key, o, ms) => new Promise((ok) => {
  want(key, o)
  const t0 = performance.now()
  const check = () => (ready(key, o) ? ok(true) : performance.now() - t0 > ms ? ok(false) : setTimeout(check, 40))
  check()
})
function nearest(arr, i) {
  for (let d = 0; d < arr.length; d++) {
    if (arr[i - d]) return arr[i - d]
    if (arr[i + d]) return arr[i + d]
  }
  return null
}
// полотно — не більше за сам кадр: зайві пікселі (ретина, 4K) нічого не додають до картинки, лише гальмують кожен кадр
function fit(im) {
  const vw = innerWidth, vh = innerHeight
  const cover = Math.max(vw / im.naturalWidth, vh / im.naturalHeight)
  const b = Math.min(lite ? 1 : window.devicePixelRatio || 1, 2, 1 / cover)
  const w = Math.round(vw * b), h = Math.round(vh * b)
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
}
// перед польотом розпаковуємо кадри у фоні в порядку показу. Браузер тримає розпаковане недовго (105 кадрів ≈ 600 МБ),
// тож на другому прольоті (назад) малювання змушувало розпаковувати просто в кадрі — звідси «підлагує обратно»
function prime(arr, dir) {
  const ok = new Set(), n = arr.length, jobs = []
  for (let k = 0; k < n; k++) {
    const i = dir > 0 ? k : n - 1 - k, im = arr[i]
    if (!im) continue
    const p = im.decode().then(() => { ok.add(i) }, () => { ok.add(i) })
    if (jobs.length < 6) jobs.push(p)
  }
  return { ok, first: Promise.all(jobs) }
}
function pick(arr, i, ok) { // найближчий уже розпакований кадр (у бік руху), інакше найближчий завантажений
  for (let d = 0; d < 4; d++) {
    if (ok.has(i - d) && arr[i - d]) return arr[i - d]
    if (ok.has(i + d) && arr[i + d]) return arr[i + d]
  }
  return nearest(arr, i)
}
function draw(im) {
  const cw = canvas.width, ch = canvas.height, iw = im.naturalWidth, ih = im.naturalHeight
  const s = Math.max(cw / iw, ch / ih), dw = iw * s, dh = ih * s
  ctx.drawImage(im, (cw - dw) / 2, (ch - dh) / 2, dw, dh)
  canvas.dataset.drawn = String((Number(canvas.dataset.drawn) || 0) + 1)
}
const easeFilm = (t) => 0.3 * t + 0.7 * (0.5 - Math.cos(Math.PI * t) / 2) // м’який старт і посадка, без «стоп-кадру» посередині

// грає переліт key вперед (dir 1) чи назад (-1); повертає null, якщо кадрів замало — тоді звичайна зміна фону
async function fly(key, dir, { from, to, enterAt, onEnter }) {
  const f = films[key], o = orient()
  want(key, o)
  const arr = f.img[o]
  if (!ready(key, o)) return null
  const { ok, first } = prime(arr, dir)
  await Promise.race([first, wait(160)]) // перші кадри розпаковані — старт без ривка
  fit(arr[0])
  const toHero = to === 'hero'
  const seamless = (dir > 0 ? f.seam[0] : f.seam[1]) === from // перший кадр = поточний фон — без розчинення
  stage.classList.add('flying')
  canvas.classList.toggle('snap', seamless)
  draw(dir > 0 ? arr[0] : arr[f.n - 1])
  canvas.classList.add('on')
  return new Promise((done) => {
    const t0 = performance.now()
    let entered = false, swapped = false
    const step = (now) => {
      const t = clamp((now - t0) / f.ms), p = easeFilm(t)
      const k = Math.round((dir > 0 ? p : 1 - p) * (f.n - 1))
      const im = pick(arr, k, ok)
      if (im) draw(im)
      if (!entered && t >= enterAt) { entered = true; onEnter() }
      if (toHero && !swapped && t >= 0.8) { swapped = true; setBg('hero', true); canvas.classList.remove('snap'); canvas.classList.remove('on') } // назад у гори — проліт розчиняється у фото
      if (t < 1) return requestAnimationFrame(step)
      if (!toHero) { setBg(to, true); canvas.classList.add('snap'); canvas.classList.remove('on') } // останній кадр = фон, підміна непомітна
      stage.classList.remove('flying')
      done(true)
    }
    requestAnimationFrame(step)
  })
}

// ── перехід ──
function mark() {
  stage.dataset.s = String(cur)
  for (const g of goers) if (g.closest('.links, .dots')) g.setAttribute('aria-current', Number(g.dataset.go) === cur ? 'true' : 'false')
  neighbours()
  if (cur) openImgs(cur + 2)
  const id = scenes[cur].id
  history.replaceState(null, '', cur === 0 ? location.pathname + location.search : `#${id}`)
  subs.forEach((f) => f(cur))
}
function stagger(sc) {
  const rs = sc.querySelectorAll('[data-r]')
  rs.forEach((r, i) => r.style.setProperty('--dl', `${(i * 0.075).toFixed(3)}s`))
}
scenes.forEach(stagger)

export async function go(j) {
  j = clamp(j, 0, N - 1)
  if (busy) { if (late && j !== cur) pending = j; return } // новий екран уже проявляється — запам'ятати, а не загубити
  if (j === cur) return
  busy = true; late = false; pending = null
  document.getElementById("deck").dataset.settled = "false"
  const i = cur, from = scenes[i], to = scenes[j]
  const bgFrom = bgNow, bgTo = to.dataset.bg // у «Домі» фон може бути іншим видом (номер, двір)
  cur = j; mark()
  to.scrollTop = j > i ? 0 : to.scrollHeight // довгий екран: уперед — з початку, назад — з кінця
  from.classList.remove('in'); from.classList.add('out')
  setTimeout(() => from.classList.remove('cur', 'out'), 300)
  const enter = () => { to.classList.add('cur'); void to.offsetWidth; to.classList.add('in'); late = true }
  const lo = Math.min(i, j), key = filmsOk && Math.abs(j - i) === 1 && !reduced() ? (scenes[lo].dataset.film || null) : null
  let flew = null
  if (key) {
    // кадри ще в дорозі (свайпнули одразу після відкриття) — чекаємо до 0,9 с, щоб переліт був завжди, а не через раз
    if (!ready(key, orient())) await waitReady(key, orient(), 900)
    flew = await fly(key, j > i ? 1 : -1, { from: bgFrom, to: bgTo, enterAt: j > i ? 0.8 : 0.76, onEnter: enter })
  }
  if (!flew) {
    setBg(bgTo, false)
    await wait(reduced() ? 150 : 380)
    enter()
    await wait(reduced() ? 250 : 600)
  }
  await wait(300) // дати тексту проявитися; свайп, зроблений у цей час, виконається одразу після
  busy = false
  document.getElementById("deck").dataset.settled = "true"
  if (pending !== null) { const p = pending; pending = null; go(p) }
}
export const next = () => go(cur + 1)
export const prev = () => go(cur - 1)

// ── керування ──
const scrollable = (el, dy) => { // чи може елемент під пальцем/колесом прокрутитися сам у цьому напрямку
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    const s = getComputedStyle(n)
    if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) {
      if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (dy < 0 && n.scrollTop > 0)) return true
    }
  }
  return false
}

// ── жест веде перехід ──
// Палець і тачпад тягнуть переліт дрона (або зміну фону) за рухом руки; відпустили — магніт: далі чверті шляху
// чи різкий змах — доїжджає до наступного екрана, інакше м'яко повертається. Колесо миші: один клац — один екран.
let D = null, tDraw = 0, lastEnd = 0
const ease3 = (t) => 1 - Math.pow(1 - t, 3)
function grab(dir, src) {
  if (busy || D) return null
  const i = cur, j = i + dir
  if (j < 0 || j >= N) return null
  const from = scenes[i], to = scenes[j], bgFrom = bgNow, bgTo = to.dataset.bg
  const lo = Math.min(i, j), k0 = scenes[lo].dataset.film || null
  const key = filmsOk && !reduced() && k0 && ready(k0, orient()) ? k0 : null
  busy = true; late = false; pending = null
  document.getElementById("deck").dataset.settled = "false"
  const d = D = { i, j, dir, src, key, from, to, bgFrom, bgTo, p: 0, target: 0, settling: false, entered: false, swapped: false }
  from.classList.add('drag'); from.style.setProperty('--dir', String(dir)); from.style.setProperty('--p', '0')
  if (key) {
    const f = films[key], arr = f.img[orient()]
    d.f = f; d.arr = arr; d.ok = prime(arr, dir).ok; d.toHero = bgTo === 'hero'; d.enterAt = dir > 0 ? 0.8 : 0.76
    d.seamless = (dir > 0 ? f.seam[0] : f.seam[1]) === bgFrom
    fit(arr[0])
    stage.classList.add('flying')
    canvas.classList.toggle('snap', d.seamless)
    draw(dir > 0 ? arr[0] : arr[f.n - 1])
    canvas.classList.add('on')
  } else {
    d.enterAt = 0.55
    loadBg(bgTo)
    const L = bgs[bgTo]
    if (L && bgTo !== bgFrom) { d.layer = L; L.style.opacity = '0'; L.classList.add('snap', 'on'); lift(L, bgs[bgFrom]) }
  }
  return d
}
function paint() {
  const d = D
  if (!d) return
  d.from.style.setProperty('--p', d.p.toFixed(4))
  if (d.key) {
    const k = Math.round((d.dir > 0 ? d.p : 1 - d.p) * (d.f.n - 1))
    const im = pick(d.arr, k, d.ok)
    if (im) draw(im)
  } else if (d.layer) d.layer.style.opacity = d.p.toFixed(4)
}
const paintSoon = () => { if (!tDraw) tDraw = requestAnimationFrame(() => { tDraw = 0; paint() }) }
function enterTo(d) { d.entered = true; d.to.classList.add('cur'); void d.to.offsetWidth; d.to.classList.add('in'); late = true }
// відпустили: commit — доїхати (v — швидкість у частках шляху за мс), інакше назад
function release(commit, v = 0) {
  const d = D
  if (!d || d.settling) return
  d.settling = true
  const p0 = d.p, to1 = commit ? 1 : 0, span = Math.abs(to1 - p0)
  let ms = commit ? Math.max(280, span * (d.key ? d.f.ms * 0.78 : 820)) : Math.max(200, span * 700)
  if (commit && v > 0) ms = Math.max(260, Math.min(ms, (span / v) * 1.6)) // кинули — доїжджає швидше
  if (commit) { cur = d.j; mark(); d.to.scrollTop = d.dir > 0 ? 0 : d.to.scrollHeight }
  const t0 = performance.now()
  const step = (now) => {
    const t = clamp((now - t0) / ms)
    d.p = p0 + (to1 - p0) * ease3(t)
    paint()
    if (commit && !d.entered && d.p >= d.enterAt) enterTo(d)
    if (commit && d.toHero && !d.swapped && d.p >= 0.8) { d.swapped = true; setBg('hero', true); canvas.classList.remove('snap', 'on') }
    if (t < 1) return requestAnimationFrame(step)
    finish(commit)
  }
  requestAnimationFrame(step)
}
function finish(commit) {
  const d = D
  if (commit) {
    if (!d.entered) enterTo(d)
    if (d.key && !d.toHero) { setBg(d.bgTo, true); canvas.classList.add('snap'); canvas.classList.remove('on') } // останній кадр = фон
    else if (d.key && !d.swapped) { setBg('hero', true); canvas.classList.remove('snap', 'on') }
    else if (d.layer) { d.layer.style.opacity = ''; bgNow = d.bgFrom; setBg(d.bgTo, true) }
    d.from.classList.remove('drag', 'in', 'cur')
  } else {
    if (d.key) { canvas.classList.toggle('snap', d.seamless); canvas.classList.remove('on') }
    else if (d.layer) { d.layer.style.opacity = ''; d.layer.classList.remove('on') }
    d.from.classList.remove('drag')
  }
  d.from.style.removeProperty('--p')
  stage.classList.remove('flying')
  D = null; lastEnd = performance.now()
  setTimeout(() => {
    busy = false
    document.getElementById("deck").dataset.settled = "true"
    if (pending !== null) { const p = pending; pending = null; go(p) }
  }, commit ? 200 : 0)
}

// тачпад і колесо: дельти рухають переліт (зі згладжуванням), пауза 140 мс — магніт
const W_SPAN = 420
let wLast = 0, wArmed = true, wPrev = 0, wIdle = 0, wLoop = 0
const wSmooth = () => {
  wLoop = 0
  const d = D
  if (!d || d.src !== 'wheel' || d.settling) return
  d.p += (d.target - d.p) * 0.3
  if (Math.abs(d.target - d.p) < 0.002) d.p = d.target
  paint()
  if (d.target >= 1 && d.p > 0.97) return release(true)
  wLoop = requestAnimationFrame(wSmooth)
}
const wRelease = () => { const d = D; if (d && d.src === 'wheel' && !d.settling) release(d.target > 0.14) }
addEventListener('wheel', (e) => {
  if (sheetOpen()) return
  if (e.ctrlKey) return // масштаб сторінки
  const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY
  const dx = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX
  if (Math.abs(dx) > Math.abs(dy)) return // горизонтальний жест — стрічка занять сама
  const now = performance.now(), a = Math.abs(dy)
  if (!D && scrollable(e.target, dy)) { wLast = now; wArmed = false; return } // догортали довгий екран — інерція не перекине далі
  e.preventDefault()
  if (now - wLast > 200) wArmed = true // пауза — новий жест
  else if (!wArmed && !D && a > Math.max(14, wPrev * 2.2) && now - lastEnd > 250) wArmed = true // новий змах поверх інерції тачпада
  wLast = now; wPrev = a
  const d = D
  if (d && d.src === 'wheel' && !d.settling) {
    d.target = clamp(d.target + (dy * d.dir) / W_SPAN)
    clearTimeout(wIdle); wIdle = setTimeout(wRelease, 140)
    if (!wLoop) wLoop = requestAnimationFrame(wSmooth)
    return
  }
  if (busy || D) { if (late && wArmed && a > 6) { wArmed = false; pending = clamp(cur + Math.sign(dy), 0, N - 1) } return }
  if (!wArmed || a < 1) return
  wArmed = false
  const g = grab(Math.sign(dy), 'wheel')
  if (!g) return
  if (e.deltaMode !== 0 || a >= 50) { release(true); return } // клац колеса миші (тачпад починає з дрібних дельт) — одразу один екран
  g.target = clamp(a / W_SPAN)
  clearTimeout(wIdle); wIdle = setTimeout(wRelease, 140)
  wLoop = requestAnimationFrame(wSmooth)
}, { passive: false })

// палець: переліт іде за пальцем 1:1 (повний шлях — 38% висоти екрана), відпустили — магніт з урахуванням швидкості
let tx = 0, ty = 0, tMode = '', tFired = false, tS = [], tT0 = 0
const tSpan = () => Math.max(220, innerHeight * 0.38)
addEventListener('touchstart', (e) => {
  if (sheetOpen() || e.touches.length > 1) { tMode = 'off'; return }
  tx = e.touches[0].clientX; ty = e.touches[0].clientY; tMode = ''; tFired = false; tS = []; tT0 = performance.now()
}, { passive: true })
addEventListener('touchmove', (e) => {
  if (tMode === 'off' || sheetOpen()) return
  const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = tx - x, dy = ty - y
  if (!tMode) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
    tMode = Math.abs(dy) > Math.abs(dx) ? (scrollable(e.target, dy) ? 'off' : 'v') : 'h'
    if (tMode === 'v') { ty = y + Math.sign(dy) * 8 } // мертва зона не з'їдає хід
  }
  if (tMode !== 'v') return
  if (e.cancelable) e.preventDefault()
  const ddy = ty - y, now = performance.now()
  tS.push([now, ddy]); if (tS.length > 6) tS.shift()
  if (!D) {
    if (busy) { if (late && !tFired && Math.abs(ddy) > 30) { tFired = true; pending = clamp(cur + Math.sign(ddy), 0, N - 1) } return }
    if (tFired || Math.abs(ddy) < 1) return
    if (!grab(Math.sign(ddy), 'touch')) { tFired = true; return }
  }
  const d = D
  if (d.src !== 'touch' || d.settling) return
  d.p = clamp((ddy * d.dir) / tSpan())
  paintSoon()
}, { passive: false })
const tEnd = () => {
  const d = D
  if (tMode !== 'v' || !d || d.src !== 'touch' || d.settling) return
  let v = 0 // швидкість у частках шляху за мс, у бік переходу (палець зупинився перед тим, як відпустити, — швидкості нема)
  if (tS.length > 1 && performance.now() - tS[tS.length - 1][0] < 120) { const [t1, y1] = tS[tS.length - 1], k = tS.findIndex(([t]) => t1 - t < 90), [t0, y0] = tS[Math.max(0, Math.min(k, tS.length - 2))]; v = t1 > t0 ? (((y1 - y0) * d.dir) / tSpan()) / (t1 - t0) : 0 }
  const quick = performance.now() - tT0 < 280 && d.p * tSpan() > 10 // короткий різкий змах теж гортає
  const commit = (d.p > 0.24 && v > -0.0006) || v > 0.0011 || quick
  release(commit, v)
}
addEventListener('touchend', tEnd, { passive: true })
addEventListener('touchcancel', tEnd, { passive: true })

// заздалегідь «гріємо» кадри сусідніх перельотів — перший рух пальцем без ривка
function hot() {
  if (!filmsOk || reduced()) return
  const o = orient()
  const near = [[scenes[cur].dataset.film, 1], [scenes[cur - 1]?.dataset.film, -1]] // переліт уперед і назад від поточного екрана
  for (const [k, dir] of near) if (k && ready(k, o)) prime(films[k].img[o], dir)
}
let hotT = 0
onScene(() => { clearTimeout(hotT); hotT = setTimeout(hot, 700) })

addEventListener('keydown', (e) => {
  if (sheetOpen() || e.altKey || e.metaKey || e.ctrlKey) return
  const t = e.target
  if (t instanceof HTMLElement && (t.matches('input, textarea, select') || t.isContentEditable)) return
  const k = e.key
  if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey && !t.closest?.('button, a'))) { e.preventDefault(); next() }
  else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); prev() }
  else if (k === 'Home') { e.preventDefault(); go(0) }
  else if (k === 'End') { e.preventDefault(); go(N - 1) }
})

for (const g of goers) g.addEventListener('click', (e) => { e.preventDefault(); go(Number(g.dataset.go)) })

// екрани, що не влізли по висоті, гортаються всередині (CSS .scene.tall)
function measure() {
  for (const sc of scenes) { // міряємо саму обгортку: offsetHeight не залежить від зсуву появи (translate)
    const w = sc.querySelector(':scope > .wrap'), cs = getComputedStyle(sc)
    if (!w) continue
    const room = sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
    sc.classList.toggle('tall', w.offsetHeight > room + 1)
  }
}
let mT = 0
const remeasure = () => { clearTimeout(mT); mT = setTimeout(measure, 120) }
// фото інших екранів (img loading=lazy) сховані, поки екран не отримав .pre (site.css): у колоді всі екрани лежать у вікні,
// і браузер тягнув ці 1,1 МБ одразу — на повільному 4G фото гор першого екрана ділило з ними канал і приходило на 8-й секунді.
// Черга: фото гор → фото двох найближчих екранів → кадри першого перельоту → решта. Людина гортає — наступні два відкриваються одразу.
function openImgs(upTo) {
  let more = false
  scenes.forEach((s, k) => { if (k <= upTo && !s.classList.contains('pre')) { s.classList.add('pre'); more = true } })
  if (more) remeasure()
}
const got = (im) => (!im || im.complete ? Promise.resolve() : new Promise((ok) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }) }))
const waitImgs = (upTo, ms, extra = []) => Promise.race([wait(ms), Promise.all([...scenes.slice(0, upTo + 1)
  .flatMap((s) => [...s.querySelectorAll('img[loading="lazy"]')])
  .filter((im) => im.getClientRects().length), ...extra].map(got))]) // лише ті, що справді показуються (на телефоні фото «Комплексу» — у колоді kom.js)

// ── старт ──
export function start() {
  document.getElementById("deck").dataset.settled = "true"
  const h = location.hash.slice(1)
  const at = Math.max(0, scenes.findIndex((s) => s.id === h))
  cur = at
  if (at) setBg(scenes[at].dataset.bg, true)
  scenes[at].classList.add('cur')
  mark()
  requestAnimationFrame(() => requestAnimationFrame(() => { scenes[at].classList.add('in'); document.documentElement.classList.add('ready') }))
  // після головного фото — фото двох найближчих екранів, тоді кадри першого перельоту (не чекаючи всієї сторінки), далі — решта фото,
  // другий переліт і фони
  filmsOk = !reduced() && !navigator.connection?.saveData && !/(^|-)2g$/.test(navigator.connection?.effectiveType || '')
  const hero = bgs.hero.querySelector('img'), nextBg = scenes[at + 1]?.dataset.bg
  const later = () => {
    warmed = true
    neighbours()
    if (filmsOk) { want('a', orient()); if(cur >= 1) want('b', orient()) }
  }
  const loaded = new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true })))
  got(hero)
    .then(() => { openImgs(at + 2); loadBg(nextBg); return waitImgs(at + 2, 4000, [bgs[nextBg]?.querySelector('img')]) })
    .then(() => filmsOk && waitReady('a', orient(), 6000))
    .then(() => { openImgs(scenes.length); return loaded })
    .then(() => setTimeout(later, 120))
  addEventListener('resize', () => { remeasure(); if (filmsOk && warmed) { want('a', orient()); want('b', orient()) } })
  measure()
  document.fonts?.ready.then(remeasure)
  addEventListener('load', remeasure, { once: true })
}
