import { media } from './media.js'
// «Про комплекс» (власник 10.12, макет Figma 169-61): розділи «два фото + опис» (config.js KOM) — «Дім», «Паркінг», «Номери»…
// Розділи гортають стрілки в картці, точки розділів, ← → на клавіатурі й свайп по картці.
// ПК і планшет: обидва фото розділу поруч — нові проявляються поверх старих, без порожнього кадру; друге трохи пізніше, текст — разом.
// Телефон (власник 10.12: «слайды фото отдельно, листание разделов отдельно кнопками стрелок в форме»): фото розділу — колода,
// як у «Відпочинку» (попереду одне, позаду наступне під склом; гортається пальцем, точками над колодою чи дотиком); стан — data-k,
// стилі спільні з .act. Новий розділ — нові фото проявляються в тих самих картках, попереду — перше.
import { KOM } from './config.js'
import { onScene, current } from './deck.js'
import { reduced } from './util.js'

const src = (k) => media(`/img/kom/${k}.webp`), srcset = (k) => `${media(`/img/kom/${k}.webp`)} 1000w`
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const mod = (a, n) => ((a % n) + n) % n
const photos = (s) => [s.a, s.b].filter(Boolean)
const ready = (ims) => Promise.race([Promise.all(ims.map((im) => im.decode().catch(() => {}))), wait(1500)]) // готові або повільна мережа

export function initKom() {
  const root = document.getElementById('kom')
  if (!root) return
  const me = [...document.querySelectorAll('.scene')].indexOf(root.closest('.scene'))
  const figs = [root.querySelector('.kom-a'), root.querySelector('.kom-b')]
  const stack = root.querySelector('.kom-stack'), pile = matchMedia('(max-width: 599.98px) and (orientation: portrait)')
  const tBox = root.querySelector('.kom-t'), h = tBox.querySelector('.kom-h'), x = tBox.querySelector('.txt')
  const setDots = root.querySelector('.kom-dots-c'), phDots = root.querySelector('.kom-dots-m')
  const SIZES = figs[0].querySelector('img').sizes
  const N = KOM.length
  let i = 0, tok = 0, figAt = 0

  // перший розділ уже в HTML — лише кадрування
  figs.forEach((f, n) => { const p = (n ? KOM[0].b : KOM[0].a)[2]; if (p) f.querySelector('img').style.objectPosition = p })

  const cache = new Map()
  const pre = (j) => { if (pile.matches) return; for (const [k] of photos(KOM[mod(j, N)])) if (!cache.has(k)) { const im = new Image(); im.decoding = 'async'; im.sizes = SIZES; im.srcset = srcset(k); im.src = src(k); cache.set(k, im) } }
  const img = ([k, alt, pos], sizes, lazy = false) => {
    const im = document.createElement('img')
    if (lazy) im.loading = 'lazy' // перша колода телефона чекає на фото першого екрана разом з іншими (deck.js openImgs, site.css .pre)
    im.alt = alt; im.decoding = 'async'; im.sizes = sizes; im.srcset = srcset(k); im.src = src(k)
    if (pos) im.style.objectPosition = pos
    return im
  }
  function put(fig, im, before = null, fade = true) { // нове фото проявляється поверх старого, старе прибираємо, коли згасне
    const old = [...fig.querySelectorAll('img')]
    if (!fade || reduced()) { old.forEach((o) => o.remove()); fig.insertBefore(im, before); return }
    im.classList.add('nx'); fig.insertBefore(im, before)
    void im.offsetWidth
    im.classList.remove('nx')
    setTimeout(() => old.forEach((o) => o.remove()), 1150)
  }

  // точки розділів (одна група: під описом на ПК, над карткою на планшеті й телефоні)
  const marks = KOM.map((s, n) => {
    const b = document.createElement('button')
    b.type = 'button'; b.setAttribute('aria-label', s.t)
    b.addEventListener('click', () => show(n))
    setDots.append(b)
    return b
  })
  const mark = () => marks.forEach((b, n) => b.setAttribute('aria-current', String(n === i)))
  mark()

  // ── телефон: колода фото розділу. Карток щонайменше 3 (два фото → a, b, a, b), щоб гортання йшло по колу, як у «Відпочинку» ──
  const deckEl = document.createElement('div')
  deckEl.className = 'kom-pile'; deckEl.dataset.r = ''
  const dl = figs[0].style.getPropertyValue('--dl') // затримку появи deck.js уже роздав — беремо ту, що в першого фото
  if (dl) deckEl.style.setProperty('--dl', dl)
  stack.append(deckEl)
  let cards = [], M = 0, pi = 0, base = 0, deckAt = -1, phMarks = []
  const count = () => photos(KOM[i]).length
  function build(m) { // картки колоди (лише коли змінюється їх кількість)
    deckEl.replaceChildren()
    cards = Array.from({ length: m }, () => {
      const f = document.createElement('figure'), g = document.createElement('i')
      f.className = 'kp'; g.className = 'glint'; g.setAttribute('aria-hidden', 'true')
      f.append(g)
      f.addEventListener('click', () => goPhoto(pi + 1))
      deckEl.append(f)
      return f
    })
    M = m; pi = mod(pi, M)
  }
  function dotsFor(c) { // точки фото над колодою
    if (phMarks.length === c) return
    phDots.replaceChildren()
    phMarks = Array.from({ length: c }, (_, d) => {
      const b = document.createElement('button')
      b.type = 'button'; b.setAttribute('aria-label', `Фото ${d + 1} з ${c}`)
      b.addEventListener('click', () => goPhoto(pi + mod(d - mod(pi - base, count()), count())))
      phDots.append(b)
      return b
    })
  }
  function lay() {
    cards.forEach((c, n) => { const k = mod(n - pi, M); c.dataset.k = k === 0 ? '0' : k === 1 ? '1' : k === 2 ? '2' : k === M - 1 ? 'prev' : 'back' })
    const at = mod(pi - base, count())
    phMarks.forEach((b, d) => b.setAttribute('aria-current', String(d === at)))
  }
  const goPhoto = (n) => { pi = mod(n, M); lay() }
  async function fill(fade, my = tok, lazy = false) { // фото розділу i в картки: попереду (pi) — перше, у склі — наступне
    const P = photos(KOM[i]), c = P.length, m = c >= 3 ? c : c * Math.ceil(3 / c)
    const ims = P.map((ph) => img(ph, '92vw', lazy))
    if (fade) { await Promise.all([ready(ims), wait(180)]); if (my !== tok) return }
    if (m !== M) { build(m); fade = false }
    base = pi; deckAt = i
    const used = new Set()
    cards.forEach((card, n) => {
      const d = mod(n - base, c), im = used.has(d) ? ims[d].cloneNode() : ims[d]
      used.add(d); put(card, im, card.querySelector('.glint'), fade)
    })
    dotsFor(c); lay()
  }
  if (pile.matches) fill(false, tok, true)

  // розділ: на телефоні — нові фото в колоду, на ПК і планшеті — обидва фото поруч; текст згасає й проявляється разом із фото
  async function show(j) {
    j = mod(j, N)
    if (j === i) return
    i = j; mark()
    const my = ++tok, s = KOM[j]
    tBox.classList.add('swap')
    await (pile.matches ? fill(true, my) : paint(j, my))
    if (my !== tok) return
    h.textContent = s.t; x.textContent = s.x
    tBox.classList.remove('swap')
  }
  async function paint(j, my) {
    const ims = photos(KOM[j]).map((ph) => img(ph, SIZES))
    await Promise.all([ready(ims), wait(180)])
    if (my !== tok) return
    put(figs[0], ims[0])
    setTimeout(() => { if (my === tok) put(figs[1], ims[1]) }, reduced() ? 0 : 120)
    figAt = j
    pre(j + 1)
  }
  pile.addEventListener('change', () => { // повернули телефон чи змінили вікно — фото наздоганяють поточний розділ
    if (pile.matches) { if (deckAt !== i || !cards.length) fill(false) }
    else if (figAt !== i) paint(i, tok)
  })

  // картка тримає висоту найдовшого розділу (міряємо прихованою копією) — при гортанні фото й картка не стрибають
  // лише там, де картка в потоці під фото (планшет і телефон стоячи); на ПК вона по центру першого фото — запас не потрібен
  const flow = matchMedia('(max-width: 1100.98px) and (orientation: portrait)')
  const fit = () => {
    if (!flow.matches) { tBox.style.minHeight = ''; return }
    const c = tBox.cloneNode(true)
    c.removeAttribute('aria-live'); c.setAttribute('aria-hidden', 'true')
    Object.assign(c.style, { position: 'absolute', visibility: 'hidden', left: '0', top: '0', minHeight: '0', width: `${tBox.getBoundingClientRect().width}px` })
    tBox.parentNode.append(c)
    const ch = c.querySelector('.kom-h'), cx = c.querySelector('.txt')
    let m = 0
    for (const s of KOM) { ch.textContent = s.t; cx.textContent = s.x; m = Math.max(m, c.offsetHeight) }
    c.remove()
    tBox.style.minHeight = `${Math.ceil(m)}px`
  }
  let fT = 0
  addEventListener('resize', () => { clearTimeout(fT); fT = setTimeout(fit, 150) })
  document.fonts?.ready.then(fit)
  fit()

  root.querySelector('.kom-next').addEventListener('click', () => show(i + 1))
  root.querySelector('.kom-prev').addEventListener('click', () => show(i - 1))
  for (const f of figs) f.addEventListener('click', () => show(i + 1)) // ПК: клік по фото — наступний розділ

  // стрілки ← → на цьому екрані — розділи (↑ ↓ гортають екрани — deck.js)
  addEventListener('keydown', (e) => {
    if (current() !== me || e.altKey || e.metaKey || e.ctrlKey) return
    const c = document.documentElement.classList
    if (c.contains('sheet-open') || c.contains('menu-open')) return
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1) } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1) }
  })

  // жест убік (колода екранів горизонтальних жестів не бере). Телефон, по фото: картка йде за пальцем, як у «Відпочинку» —
  // далі ніж чверть ширини або різкий змах гортає фото, інакше повертається. Деінде (картка, заголовок; планшет) — свайп гортає розділ
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, mode = 'off', onDeck = false
  const props = ['--dx', '--rot', '--p', '--q', '--o']
  const clear = () => { for (const c of cards) for (const k of props) c.style.removeProperty(k) }
  root.addEventListener('touchstart', (e) => {
    mode = e.touches.length === 1 ? '' : 'off'
    onDeck = pile.matches && !!e.target.closest('.kom-pile, .kom-dots-m')
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now(); dx = 0
  }, { passive: true })
  root.addEventListener('touchmove', (e) => {
    if (mode === 'off' || !onDeck) return
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0
    if (!mode) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return
      mode = Math.abs(mx) > Math.abs(my) ? 'h' : 'off'
      if (mode === 'off') return
      deckEl.classList.add('drag')
    }
    const W = deckEl.clientWidth, cur = cards[pi], nx = cards[mod(pi + 1, M)], k2 = cards[mod(pi + 2, M)], pv = cards[mod(pi - 1, M)]
    clear(); dx = mx
    if (mx < 0) { // уліво: фото йде за пальцем, скло виходить уперед і «відтає», за ним проступає наступне
      const f = Math.min(1, -dx / W)
      cur.style.setProperty('--dx', dx + 'px'); cur.style.setProperty('--rot', (dx / W) * 8 + 'deg')
      nx.style.setProperty('--p', f); k2.style.setProperty('--p', f)
    } else { // управо: попереднє прилітає зліва, поточне відходить у скло, скло тане
      const f = Math.min(1, dx / W)
      pv.style.setProperty('--dx', dx * 1.12 + 'px'); pv.style.setProperty('--rot', -8 * (1 - f) + 'deg'); pv.style.setProperty('--o', Math.min(1, f * 3))
      cur.style.setProperty('--q', f); nx.style.setProperty('--q', f)
    }
  }, { passive: true })
  const end = (e) => {
    if (mode === 'off') return
    const was = mode
    mode = 'off'
    if (onDeck) {
      if (was !== 'h') return
      const W = deckEl.clientWidth, quick = performance.now() - t0 < 260 && Math.abs(dx) > 30
      deckEl.classList.remove('drag'); clear()
      if (dx < -W * 0.22 || (quick && dx < 0)) goPhoto(pi + 1)
      else if (dx > W * 0.22 || (quick && dx > 0)) goPhoto(pi - 1)
      else lay()
      return
    }
    if (e.type !== 'touchend') return
    const t = e.changedTouches[0], sx = t.clientX - x0, sy = t.clientY - y0
    if (Math.abs(sx) > 40 && Math.abs(sx) > Math.abs(sy) * 1.4) show(i + (sx < 0 ? 1 : -1))
  }
  root.addEventListener('touchend', end, { passive: true })
  root.addEventListener('touchcancel', end, { passive: true })

  // підказка «Гортайте вбік» (як у «Відпочинку»): лише телефон; уперше відкрили екран — фото на мить розмиваються, по центру
  // переднього — напис і крапка, що їде вбік; за ~2 с зникає. Раз за відвідування; дотик — одразу ховає
  const tip = document.createElement('div')
  tip.className = 'kom-tip'; tip.setAttribute('aria-hidden', 'true')
  tip.innerHTML = '<span class="tip-in"><span class="sw"><i></i></span>Гортайте вбік</span>'
  stack.append(tip)
  let shown = false, h1 = 0, h2 = 0
  const hide = () => { clearTimeout(h1); clearTimeout(h2); stack.classList.remove('coach') }
  root.addEventListener('touchstart', hide, { passive: true })

  onScene((c) => {
    if (Math.abs(c - me) <= 1) pre(i + 1)
    if (c !== me) return hide()
    if (shown || !pile.matches) return
    shown = true
    const go = () => { // чекаємо, поки екран доїде й колода проявиться повністю, тоді ще мить — і підказка
      if (current() !== me) return
      const im = cards[pi]?.querySelector('img:last-of-type')
      if (+getComputedStyle(deckEl).opacity < 0.99 || !im?.complete) { h1 = setTimeout(go, 150); return }
      h1 = setTimeout(() => { stack.classList.add('coach'); h2 = setTimeout(hide, 2300) }, 500)
    }
    h1 = setTimeout(go, 700)
  })
}
