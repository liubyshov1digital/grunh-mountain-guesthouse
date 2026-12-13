// «Фарба у воді» на кнопках: під курсором у кнопці живе маленька справжня рідина (stable fluids, Jos Stam, + завихрення).
// Рух руки штовхає воду й лишає фарбу — гуцульський червоний і золото на «жарі ватри»; рука пішла — фарба осідає.
// Сітка дрібна (клітинка 3 px), рахується на процесорі за ~0,3 мс, малюється в маленьке полотно, яке браузер плавно розтягує.
// Без WebGL і сторонніх скриптів. Лише на пристроях з мишею; на дотик — короткий сплеск. «Менше руху» — без рідини.
import { reduced } from './util.js'

const CELL = 3
const GLASS = { a: [255, 118, 46], b: [255, 206, 122] }
const ss = (x) => (x <= 0.04 ? 0 : x >= 0.9 ? 1 : ((x - 0.04) / 0.86) ** 2 * (3 - 2 * ((x - 0.04) / 0.86)))

class Fluid {
  constructor(btn) {
    this.btn = btn
    this.power = btn.classList.contains('glass') ? 0.7 : 0.82 // головна кнопка — густіший жар
    this.cv = document.createElement('canvas')
    this.cv.className = 'ink'
    this.cv.setAttribute('aria-hidden', 'true')
    this.ctx = this.cv.getContext('2d')
    btn.prepend(this.cv)
    this.px = this.py = this.vx = this.vy = 0
    this.inside = false; this.run = false; this.idle = 0; this.t = 0
    this.size()
  }
  size() { // розмір кнопки без transform: натиснута (scale 0.96) чи ще в’їжджає кнопка не перестворює полотно — інакше фарба зникала одним кадром
    const w = this.btn.offsetWidth, h = this.btn.offsetHeight
    const W = Math.max(8, Math.round(w / CELL)), H = Math.max(4, Math.round(h / CELL))
    if (W === this.W && H === this.H) return
    this.W = W; this.H = H; this.rw = w; this.rh = h
    const n = (W + 2) * (H + 2)
    for (const k of ['u', 'v', 'u0', 'v0', 'da', 'db', 'tmp', 'curl']) this[k] = new Float32Array(n)
    this.cv.width = W; this.cv.height = H
    this.img = this.ctx.createImageData(W, H)
  }
  ix(i, j) { return i + (this.W + 2) * j }
  bound(b, x) {
    const { W, H } = this
    for (let i = 1; i <= W; i++) { x[this.ix(i, 0)] = b === 2 ? -x[this.ix(i, 1)] : x[this.ix(i, 1)]; x[this.ix(i, H + 1)] = b === 2 ? -x[this.ix(i, H)] : x[this.ix(i, H)] }
    for (let j = 1; j <= H; j++) { x[this.ix(0, j)] = b === 1 ? -x[this.ix(1, j)] : x[this.ix(1, j)]; x[this.ix(W + 1, j)] = b === 1 ? -x[this.ix(W, j)] : x[this.ix(W, j)] }
  }
  advect(b, d, d0, u, v, dt) {
    const { W, H } = this
    for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
      let x = i - dt * u[this.ix(i, j)], y = j - dt * v[this.ix(i, j)]
      x = Math.min(W + 0.5, Math.max(0.5, x)); y = Math.min(H + 0.5, Math.max(0.5, y))
      const i0 = x | 0, j0 = y | 0, s1 = x - i0, t1 = y - j0, s0 = 1 - s1, t0 = 1 - t1
      d[this.ix(i, j)] = s0 * (t0 * d0[this.ix(i0, j0)] + t1 * d0[this.ix(i0, j0 + 1)]) + s1 * (t0 * d0[this.ix(i0 + 1, j0)] + t1 * d0[this.ix(i0 + 1, j0 + 1)])
    }
    this.bound(b, d)
  }
  project() {
    const { W, H, u, v } = this, p = this.u0, div = this.v0
    for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
      div[this.ix(i, j)] = -0.5 * (u[this.ix(i + 1, j)] - u[this.ix(i - 1, j)] + v[this.ix(i, j + 1)] - v[this.ix(i, j - 1)])
      p[this.ix(i, j)] = 0
    }
    this.bound(0, div); this.bound(0, p)
    for (let k = 0; k < 14; k++) {
      for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
        p[this.ix(i, j)] = (div[this.ix(i, j)] + p[this.ix(i - 1, j)] + p[this.ix(i + 1, j)] + p[this.ix(i, j - 1)] + p[this.ix(i, j + 1)]) / 4
      }
      this.bound(0, p)
    }
    for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
      u[this.ix(i, j)] -= 0.5 * (p[this.ix(i + 1, j)] - p[this.ix(i - 1, j)])
      v[this.ix(i, j)] -= 0.5 * (p[this.ix(i, j + 1)] - p[this.ix(i, j - 1)])
    }
    this.bound(1, u); this.bound(2, v)
  }
  vortex(dt) { // завихрення: дрібні вири, як фарба, що закручується у воді
    const { W, H, u, v, curl } = this
    for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
      curl[this.ix(i, j)] = 0.5 * (v[this.ix(i + 1, j)] - v[this.ix(i - 1, j)] - u[this.ix(i, j + 1)] + u[this.ix(i, j - 1)])
    }
    for (let j = 2; j < H; j++) for (let i = 2; i < W; i++) {
      const dx = Math.abs(curl[this.ix(i + 1, j)]) - Math.abs(curl[this.ix(i - 1, j)])
      const dy = Math.abs(curl[this.ix(i, j + 1)]) - Math.abs(curl[this.ix(i, j - 1)])
      const len = Math.hypot(dx, dy) + 1e-5, c = curl[this.ix(i, j)] * 1.6 * dt
      u[this.ix(i, j)] += (dy / len) * c; v[this.ix(i, j)] -= (dx / len) * c
    }
  }
  smooth(x, k) { // лагідна дифузія: прибирає «пісок» на дрібній сітці, лишає плавні розводи
    const { W, H, tmp } = this
    tmp.set(x)
    for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
      const q = this.ix(i, j)
      x[q] = tmp[q] + k * (tmp[q - 1] + tmp[q + 1] + tmp[q - W - 2] + tmp[q + W + 2] - 4 * tmp[q])
    }
  }
  splat(x, y, fx, fy, dyeA, dyeB, r = 3.2) {
    const { W, H } = this
    const r2 = r * r * 2
    for (let j = Math.max(1, (y - r * 2) | 0); j <= Math.min(H, (y + r * 2) | 0); j++) for (let i = Math.max(1, (x - r * 2) | 0); i <= Math.min(W, (x + r * 2) | 0); i++) {
      const g = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / r2), k = this.ix(i, j)
      this.u[k] += fx * g; this.v[k] += fy * g
      this.da[k] = Math.min(1.4, this.da[k] + dyeA * g); this.db[k] = Math.min(1.4, this.db[k] + dyeB * g)
    }
  }
  step() {
    const dt = 0.9
    this.t += 1
    if (this.inside && (this.vx || this.vy)) {
      const sp = Math.min(6, Math.max(1, Math.hypot(this.vx, this.vy)))
      const w = Math.sin(this.t * 0.16) > 0 ? 1 : 0 // по черзі червоний і золото — прожилки, як у мармурі
      this.splat(this.px, this.py, this.vx * 1.8, this.vy * 1.8, 0.22 * sp * w, 0.22 * sp * (1 - w), 2.4)
      this.vx *= 0.5; this.vy *= 0.5
    }
    this.vortex(dt)
    this.smooth(this.u, 0.12); this.smooth(this.v, 0.12)
    this.project()
    this.tmp.set(this.u); this.u0.set(this.u); this.advect(1, this.u, this.u0, this.u0, this.v, dt)
    this.tmp.set(this.v); this.v0.set(this.v); this.advect(2, this.v, this.v0, this.u0, this.v0, dt)
    // u0/v0 тут — копії поля швидкості до адвекції (досить точно для такої сітки)
    this.project()
    const keep = this.inside ? 0.996 : 0.955, damp = this.inside ? 0.985 : 0.95
    this.tmp.set(this.da); this.advect(0, this.da, this.tmp, this.u, this.v, dt)
    this.tmp.set(this.db); this.advect(0, this.db, this.tmp, this.u, this.v, dt)
    this.smooth(this.da, 0.08); this.smooth(this.db, 0.08)
    let e = 0
    for (let k = 0; k < this.da.length; k++) { this.da[k] *= keep; this.db[k] *= keep; this.u[k] *= damp; this.v[k] *= damp; e += this.da[k] + this.db[k] }
    return e
  }
  draw() {
    const { W, H, img } = this, d = img.data
    let o = 0
    for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) {
      const k = this.ix(i, j)
      const a = ss(Math.min(1, this.da[k])), b = ss(Math.min(1, this.db[k]))
      const s = a + b + 1e-6 // помаранчевий дим у склі: жар і золото
      for (let c = 0; c < 3; c++) d[o + c] = (GLASS.a[c] * a + GLASS.b[c] * b) / s
      d[o + 3] = Math.min(1, s) * 255 * this.power
      o += 4
    }
    this.ctx.putImageData(img, 0, 0)
  }
  loop = () => {
    const e = this.step()
    this.draw()
    if (!this.inside && e < 0.4) this.idle++; else this.idle = 0
    if (this.idle > 20) { this.run = false; this.btn.classList.remove('inking'); return }
    requestAnimationFrame(this.loop)
  }
  start() {
    this.btn.classList.add('inking')
    if (!this.run) { this.run = true; requestAnimationFrame(this.loop) }
  }
  at(e) { const r = this.btn.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.W + 0.5, ((e.clientY - r.top) / r.height) * this.H + 0.5] }
  attach() { if (!this.cv.isConnected) this.btn.prepend(this.cv) } // кнопку могли перемалювати (book.js)
  enter(e) {
    this.attach()
    this.size()
    const [x, y] = this.at(e)
    this.px = x; this.py = y; this.vx = this.vy = 0; this.inside = true
    // рука входить у воду: перший поштовх углиб кнопки
    const cx = this.W / 2, cy = this.H / 2, d = Math.hypot(cx - x, cy - y) + 1e-3
    this.splat(x, y, ((cx - x) / d) * 5, ((cy - y) / d) * 3, 0.9, 0.5, 4)
    this.start()
  }
  move(e) {
    const [x, y] = this.at(e)
    this.vx += x - this.px; this.vy += y - this.py; this.px = x; this.py = y
  }
  leave() { this.inside = false }
  burst(e) { // дотик: сплеск на місці пальця
    this.attach()
    this.size()
    const [x, y] = this.at(e)
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; this.splat(x, y, Math.cos(a) * 6, Math.sin(a) * 6, 0.5, 0.35, 3) }
    this.inside = false
    this.start()
  }
}

export function initInk(root = document) {
  if (reduced()) return
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  const sims = new WeakMap()
  const sim = (b) => { let s = sims.get(b); if (!s) { s = new Fluid(b); sims.set(b, s) } return s }
  const sel = '.btn:not(.no-ink)'
  root.addEventListener('pointerover', (e) => {
    const b = e.target.closest?.(sel)
    if (!b || !fine.matches || e.pointerType !== 'mouse' || (e.relatedTarget && b.contains(e.relatedTarget))) return
    sim(b).enter(e)
  })
  root.addEventListener('pointermove', (e) => { const b = e.target.closest?.(sel); if (b && sims.has(b) && sims.get(b).inside) sims.get(b).move(e) })
  root.addEventListener('pointerout', (e) => {
    const b = e.target.closest?.(sel)
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget)) || !sims.has(b)) return
    sims.get(b).leave()
  })
  root.addEventListener('pointerdown', (e) => {
    const b = e.target.closest?.(sel)
    if (b && e.pointerType !== 'mouse') sim(b).burst(e)
  })
}
