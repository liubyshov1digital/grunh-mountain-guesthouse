// Вхід: колода екранів, бронювання, «Дім» з видами, голосові Василя, стрічка занять, карта.
import { TG_BOT, VOICES } from './config.js'
import { hydrateIcons, icon, reduced } from './util.js'
import { start, onScene, setBg, bgKey, current, loadBg } from './deck.js'
import { initBooking } from './book.js'
import { warm, arrive, zoomBy, relayout } from './map.js'
import { initInk } from './ink.js'
import { initKom } from './kom.js'

document.documentElement.classList.add('js')
// номери екранів — за id, не числами: новий екран (10.12 «Про комплекс») не зсуває решту
const at = (id) => [...document.querySelectorAll('.scene')].findIndex((s) => s.id === id)
const IVAN = at('ivan'), ACT = at('vidpochynok'), BOOK = at('daty'), MAP = at('de-my')
hydrateIcons()
for (const a of document.querySelectorAll('[data-tg]')) a.href = TG_BOT // адреса бота — лише в config.js

// підказка зверху
const toastEl = document.getElementById('toast')
let tt = 0
const toast = (msg) => {
  toastEl.textContent = msg; toastEl.classList.add('on')
  clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600)
}

initBooking(document.getElementById('cal'), { toast })
initInk()
initKom()

// «Дім»: перемикач видів прибрано 09.12 (власник: фото — окремою сторінкою пізніше); фон — балкон з анімацією, як був

const sub = document.getElementById('ivan-sub')
const notes = [...document.querySelectorAll('.vn')]
let playing = null, voiceTimer = null
function stopVoice() {
 clearInterval(voiceTimer); window.speechSynthesis?.cancel()
 for(const b of notes) { b.setAttribute('aria-pressed','false'); b.querySelector('.vplay').replaceChildren(icon('play')); for(const x of b.querySelectorAll('.vbars i'))x.classList.remove('on') }
 playing=null; sub.textContent=''; document.querySelector('.ivan-port').classList.remove('talk')
}
for(const b of notes) {
 const v=VOICES[b.dataset.v]
 for(const h of v.bars) b.querySelector('.vbars').append(Object.assign(document.createElement('i'),{style:`--h:${Math.max(.16,h**2.4)}`}))
 b.addEventListener('click',()=>{
  const was=playing===b;stopVoice();if(was)return
  playing=b;b.setAttribute('aria-pressed','true');b.querySelector('.vplay').replaceChildren(icon('pause'))
  document.querySelector('.ivan-port').classList.add('talk')
  const text=v.cues.map(c=>c[2]).join(' '), u=new SpeechSynthesisUtterance(text)
  u.lang='uk-UA';u.rate=.95;u.onend=()=>{if(playing===b)stopVoice()}
  const start=performance.now(),duration=v.dur*1000,bars=[...b.querySelectorAll('.vbars i')]
  voiceTimer=setInterval(()=>{
   const seconds=(performance.now()-start)/1000
   bars.forEach((x,i)=>x.classList.toggle('on',i/bars.length<seconds/v.dur))
   sub.textContent=v.cues.find(c=>seconds>=c[0]&&seconds<=c[1])?.[2]||''
   if(seconds*1000>duration)stopVoice()
  },80)
  window.speechSynthesis?.speak(u)
 })
}
// ── меню: скло на весь екран, сайт під ним розмитий; квадрати кнопки складаються в хрестик (стилі — .menu, .mi) ──
{
  const root = document.documentElement, mb = document.querySelector('.menu-b'), menu = document.getElementById('menu'), deckEl = document.getElementById('deck')
  const isOpen = () => root.classList.contains('menu-open')
  const set = (on) => {
    if (on === isOpen()) return
    root.classList.toggle('menu-open', on)
    mb.setAttribute('aria-expanded', String(on)); mb.setAttribute('aria-label', on ? 'Закрити меню' : 'Меню')
    menu.inert = !on; deckEl.inert = on // за склом нічого не фокусується
    if (on) (menu.querySelector('[aria-current="true"]') || menu.querySelector('a')).focus({ preventScroll: true })
    else if (menu.contains(document.activeElement)) mb.focus({ preventScroll: true })
  }
  mb.addEventListener('click', () => set(!isOpen()))
  menu.addEventListener('click', () => set(false)) // пункт (екран змінює deck.js), контакт чи порожнє місце — меню закривається
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.preventDefault(); set(false) } })
}
// ── заняття: на ПК картка розкривається під курсором чи фокусом ──
const acts = [...document.querySelectorAll('.act')]
const fine = matchMedia('(hover: hover) and (pointer: fine)')
const open = (a) => { for (const x of acts) x.classList.toggle('on', x === a) }
// на телефоні (портрет) — колода: одна картка попереду, дві визирають справа, гортати пальцем убік; стан — data-k (стилі в site.css)
const pile = matchMedia('(max-width: 599.98px) and (orientation: portrait)')
const actsEl = document.getElementById('acts')
const actDots = document.createElement('div')
actDots.className = 'acts-dots'
let ai = 0
const nA = acts.length, wrap = (i) => ((i % nA) + nA) % nA
// по колу (власник 10.12: «свайпати в обидва боки»): 0 — фото попереду, 1 — скляна позаду, 2 — наступна за склом, остання — prev (ліворуч)
function lay() {
  acts.forEach((a, i) => { const k = wrap(i - ai); a.dataset.k = k === 0 ? '0' : k === 1 ? '1' : k === 2 ? '2' : k === nA - 1 ? 'prev' : 'back' })
  ;[...actDots.children].forEach((b, i) => b.setAttribute('aria-current', String(i === ai)))
  open(acts[ai])
}
const goAct = (i) => { ai = wrap(i); lay() }
acts.forEach((a, i) => {
  const g = document.createElement('i'); g.className = 'glint'; g.setAttribute('aria-hidden', 'true'); a.append(g) // відблиск на склі (телефон)
  const b = document.createElement('button')
  b.type = 'button'; b.setAttribute('aria-label', a.querySelector('h3').textContent)
  b.addEventListener('click', () => goAct(i))
  actDots.append(b)
  a.addEventListener('focus', () => (pile.matches ? goAct(i) : open(a)))
  a.addEventListener('click', () => (pile.matches ? goAct(i) : open(a)))
})
actsEl.after(actDots)
lay()
// наведення з наміром (власник 10.12: «картинки мелькають при анімації»): картка розкривається, коли курсор затримався на ній
// ~0,11 с. Раніше розкривалась кожна, через яку пролітала миша, — ряд смикався, а зсув карток підсовував під курсор сусідню
// (курсор зупинився в проміжку — відкривались ще дві). Повільне ведення відкриває картки по черзі, як і було.
{
  const DWELL = 110
  let over = null, tm = 0, px = 0, py = 0
  const aim = (e) => {
    if (e.pointerType !== 'mouse' || !fine.matches || pile.matches) return
    px = e.clientX; py = e.clientY
    const a = e.target.closest?.('.act') || null
    if (a === over) return
    over = a; clearTimeout(tm)
    if (a && !a.classList.contains('on')) tm = setTimeout(() => { const u = document.elementFromPoint(px, py)?.closest('.act'); if (u && u === over) open(u) }, DWELL)
  }
  actsEl.addEventListener('pointerover', aim)
  actsEl.addEventListener('pointermove', aim)
  actsEl.addEventListener('pointerleave', () => { clearTimeout(tm); over = null })
}
{ // жест: картка йде за пальцем; далі ніж чверть ширини або різкий змах — гортає, інакше повертається
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, mode = 'off'
  const props = ['--dx', '--rot', '--p', '--q', '--o']
  const clear = () => { for (const a of acts) for (const k of props) a.style.removeProperty(k) }
  actsEl.addEventListener('touchstart', (e) => {
    mode = pile.matches && e.touches.length === 1 ? '' : 'off'
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now(); dx = 0
  }, { passive: true })
  actsEl.addEventListener('touchmove', (e) => {
    if (mode === 'off') return
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0
    if (!mode) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return
      mode = Math.abs(mx) > Math.abs(my) ? 'h' : 'off'
      if (mode === 'off') return
      actsEl.classList.add('drag')
    }
    const W = actsEl.clientWidth, cur = acts[ai], nx = acts[wrap(ai + 1)], k2 = acts[wrap(ai + 2)], pv = acts[wrap(ai - 1)]
    clear(); dx = mx
    if (mx < 0) { // уліво: фото йде за пальцем, скло виходить уперед і «відтає», за ним проступає наступна
      const f = Math.min(1, -dx / W)
      cur.style.setProperty('--dx', dx + 'px'); cur.style.setProperty('--rot', (dx / W) * 8 + 'deg')
      nx.style.setProperty('--p', f); k2.style.setProperty('--p', f)
    } else { // управо: попереднє прилітає зліва, поточне відходить у скло, скло тане
      const f = Math.min(1, dx / W)
      pv.style.setProperty('--dx', dx * 1.12 + 'px'); pv.style.setProperty('--rot', -8 * (1 - f) + 'deg'); pv.style.setProperty('--o', Math.min(1, f * 3))
      cur.style.setProperty('--q', f); nx.style.setProperty('--q', f)
    }
  }, { passive: true })
  const end = () => {
    if (mode !== 'h') { mode = 'off'; return }
    mode = 'off'
    const W = actsEl.clientWidth, quick = performance.now() - t0 < 260 && Math.abs(dx) > 30
    actsEl.classList.remove('drag'); clear()
    if (dx < -W * 0.22 || (quick && dx < 0)) goAct(ai + 1)
    else if (dx > W * 0.22 || (quick && dx > 0)) goAct(ai - 1)
    else lay()
  }
  actsEl.addEventListener('touchend', end, { passive: true })
  actsEl.addEventListener('touchcancel', end, { passive: true })
}
{ // підказка «гортайте» (власник 09.12) — лише на телефоні (колода): уперше відкрили «Відпочинок» — картки злегка
  // розмиваються, по центру — напис і крапка, що їде вбік (без плашки); за ~2 с усе зникає. Раз за відвідування; дотик — одразу ховає.
  const tip = document.createElement('li')
  tip.className = 'acts-tip'; tip.setAttribute('aria-hidden', 'true')
  tip.innerHTML = '<span class="tip-in"><span class="sw"><i></i></span>Гортайте вбік</span>'
  actsEl.append(tip)
  let shown = false, t1 = 0, t2 = 0
  const hide = () => { clearTimeout(t1); clearTimeout(t2); actsEl.classList.remove('coach') }
  onScene((i) => {
    if (i !== ACT) return hide()
    if (shown || !pile.matches) return
    shown = true
    t1 = setTimeout(() => { actsEl.classList.add('coach'); t2 = setTimeout(hide, 2300) }, 800)
  })
  actsEl.addEventListener('touchstart', hide, { passive: true })
}
{ // автозміна (власник 09.12): поки людина не наводить, не гортає й не обирає — картки відкриваються по черзі, по колу
  const STEP = 5500, REST = 9000 // крок; пауза після дотику, кліку чи свайпу
  const strip = matchMedia('(max-width: 759.98px) and (orientation: landscape) and (max-height: 520.98px)') // стрічка — там усі картки однакові, змінювати нічого
  let tm = 0, hover = false, auto = !reduced()
  const pause = document.createElement("button"); pause.className="acts-motion";pause.textContent=auto?"Зупинити анімацію":"Відтворити анімацію";actDots.after(pause)
  pause.addEventListener("click",()=>{auto=!auto;pause.textContent=auto?"Зупинити анімацію":"Відтворити анімацію";plan()})
  const stop = () => clearTimeout(tm)
  const plan = (ms = STEP) => {
    stop()
    if (!auto || current() !== ACT || document.hidden || reduced() || hover || strip.matches) return
    tm = setTimeout(() => {
      if (!actsEl.classList.contains('drag') && !actsEl.querySelector(':focus-visible')) { // клавіатурний фокус — не відбираємо
        const cur = Math.max(0, acts.findIndex((a) => a.classList.contains('on')))
        goAct((cur + 1) % acts.length)
      }
      plan()
    }, ms)
  }
  actsEl.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; stop() } })
  actsEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; plan() } })
  for (const t of ['pointerdown', 'touchstart', 'focusin', 'keydown']) actsEl.addEventListener(t, () => { if (!hover) plan(REST) }, { passive: true })
  actDots.addEventListener('click', () => {auto=false;pause.textContent='Відтворити анімацію';stop()})
  document.addEventListener('visibilitychange', () => plan())
  onScene((i) => (i === ACT ? plan() : stop()))
}
{ // «Де ми» (власник 10.12): за мить після появи екрана — картка вгору, під нею «А Ви ще чому не тут?» у стилі знака UNYX:
  // літери то тонкі, то жирні (змінний Fixel), товщина хвилею перетікає; по діагоналі тонкої «И» котиться точка.
  // Згодом (10.12): фраза — у два рядки на половині ширини картки («А Ви ще / чому не тут?»), праворуч — «Забронювати» її висоти
  const map = document.getElementById('de-my'), why = map.querySelector('.why')
  const phone = matchMedia('(max-width: 599.98px) and (orientation: portrait)')
  const text = why.textContent.trim()
  why.setAttribute('aria-label', text); why.textContent = ''
  // b — жирна (у другому стані тонка), t — тонка (стане жирною), r — «рейка» для точки, завжди тонка
  const PAT = { 'А': 'b', 'Ви': 'br', 'ще': 'tt', 'чому': 'bbbb', 'не': 'tt', 'тут?': 'bbbb' }
  let n = 0, rail = null, mark = null
  const words = text.split(' '), lines = [0, 1].map(() => { const l = document.createElement('span'); l.className = 'wl'; l.setAttribute('aria-hidden', 'true'); why.append(l); return l })
  for (const [wi, w] of words.entries()) {
    const ws = document.createElement('span'); ws.className = 'ww'; ws.setAttribute('aria-hidden', 'true')
    const p = PAT[w] || 'b'.repeat(w.length)
    ;[...w].forEach((ch, k) => {
      const l = document.createElement('i'); l.textContent = ch; l.className = p[k] || 'b'; l.style.setProperty('--i', n++)
      if (p[k] === 'r') { rail = l; mark = document.createElement('span'); mark.className = 'bl'; l.append(mark) }
      ws.append(l)
    })
    lines[wi < Math.ceil(words.length / 2) ? 0 : 1].append(ws)
  }
  const dot = document.createElement('b'); dot.className = 'why-dot'; dot.setAttribute('aria-hidden', 'true'); rail?.append(dot) // точка живе в самій «И» — рухається разом із нею
  // середня лінія діагоналі «И» (Fixel Display, товщина 150) у частках кегля: від лівого краю літери й угору від базової лінії
  const D0 = [0.5545, 0.662], D1 = [0.1645, 0.039]
  const place = () => {
    if (!rail) return
    const fs = parseFloat(getComputedStyle(why).fontSize), by = mark.offsetTop // базова лінія від верху «И» (без урахування анімацій)
    dot.style.setProperty('--x0', D0[0] * fs + 'px'); dot.style.setProperty('--y0', by - D0[1] * fs + 'px')
    dot.style.setProperty('--x1', D1[0] * fs + 'px'); dot.style.setProperty('--y1', by - D1[1] * fs + 'px')
  }
  const fit = () => { // кегль: найширший рядок у найширшому зі станів (+ 0.25 кегля між словами) = ширина колонки фрази
    if (!phone.matches) return
    const flip = why.classList.contains('flip')
    map.style.setProperty('--wf', '100px'); why.classList.add('measure')
    const width = (f) => { why.classList.toggle('flip', f); return Math.max(...lines.map((l) => { const ws = [...l.querySelectorAll('.ww')]; return ws.reduce((s, w) => s + w.getBoundingClientRect().width, 0) / 100 + (ws.length - 1) * 0.25 })) }
    const need = Math.max(width(false), width(true))
    why.classList.toggle('flip', flip)
    map.style.setProperty('--wf', Math.min(30, why.clientWidth / need).toFixed(2) + 'px') // не більше 30 px — на широкому телефоні фраза й кнопка не роздуваються
    why.getBoundingClientRect(); why.classList.remove('measure')
    place()
  }
  document.fonts?.load('900 40px "Fixel Why"').then(fit)
  addEventListener('resize', fit)
  let t = 0, tf = 0
  let motion = !reduced()
  const pause = document.createElement('button'); pause.className='why-motion'; pause.textContent='Зупинити анімацію'; pause.addEventListener('click',()=>{motion=!motion; clearTimeout(tf); pause.textContent=motion?'Зупинити анімацію':'Відтворити анімацію';map.classList.toggle('motion-paused',!motion);if(motion)wave()}); map.querySelector('.why-row').append(pause)
  const wave = () => { if(!motion)return; why.classList.toggle('flip'); tf = setTimeout(wave, 3600) }
  onScene((i) => {
    clearTimeout(t); clearTimeout(tf)
    if (i !== MAP) { map.classList.remove('ask'); why.classList.remove('flip'); return }
    fit()
    t = setTimeout(() => { map.classList.add('ask'); if (motion) tf = setTimeout(wave, 2600) }, reduced() ? 0 : 1100)
  })
}
// стіл, що парує: тиха петля лише в цій картці й лише на екрані «Відпочинок», повільно
const steam = document.getElementById('steam')
function steamOn(on) {
  if (on && !reduced()) {
    steam.preload = 'auto'
    steam.playbackRate = 0.62
    steam.play().then(() => { steam.playbackRate = 0.62 }).catch(() => {})
  } else steam.pause()
}

// ── карта: вантажимо заздалегідь, на «Дати»; проліт — на вході в «Де ми» ──
for (const b of document.querySelectorAll('[data-zoom]')) b.addEventListener('click', () => zoomBy(Number(b.dataset.zoom)))
let rz = 0
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (current() === MAP) relayout() }, 250) })

onScene((i) => {
  if (i !== IVAN) stopVoice()
  steamOn(i === ACT)
  if (i === IVAN || i === ACT) steam.preload = 'auto'
  if (i >= BOOK) warm().catch(() => {})
  if (i === MAP) arrive()
})
start()
document.getElementById('deck').dataset.runtime = 'ready'

{ // iPhone (власник 10.12: «сайт у рамках — заповни зверху й знизу»). Safari 26 більше не бере theme-color: смуги над і під сторінкою
  // (статус-бар і панель адреси) він фарбує суцільним кольором — з фону закріпленого елемента біля краю. Тому біля кожного краю —
  // закріплена лінія 1 px кольору краю фото поточного екрана (виміряно на 390 і 440 стоячи), а від смуги у фото — м'який перехід
  // (::before / ::after сцени, див. site.css). Старі iOS беруть колір із theme-color — його теж оновлюємо.
  const EDGE = [['#847d7b', '#0d110f'], ['#1b1310', '#171d26'], ['#181311', '#151c24'], ['#314b79', '#191c1b'], ['#3f5463', '#0f1215'], ['#625e5d', '#12150e'], ['#4b5457', '#1d2825']]
  // кольори ставимо лише тим, хто їх малює (лінії, тло сторінки, переходи на .stage), а не на <html>: змінна на корені під час
  // переходу змушувала браузер щокадру перераховувати стилі всієї сторінки — якраз тоді, коли летить дрон
  const meta = document.querySelector('meta[name="theme-color"]'), stage = document.getElementById('stage'), touch = matchMedia('(pointer: coarse)')
  const [eT, eB] = ['t', 'b'].map((k) => { const e = document.createElement('i'); e.className = `edge edge-${k}`; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e })
  const tint = (i) => {
    const [t, b] = EDGE[i] || EDGE[0]
    meta?.setAttribute('content', t)
    if (!touch.matches) return
    eT.style.backgroundColor = t; eB.style.backgroundColor = b; document.body.style.backgroundColor = b
    stage.style.setProperty('--edge-t', t); stage.style.setProperty('--edge-b', b)
  }
  onScene(tint)
  tint(current()) // перший екран показано ще до підписки — фарбуємо одразу (інакше до першого гортання смуги були сірі)
}
