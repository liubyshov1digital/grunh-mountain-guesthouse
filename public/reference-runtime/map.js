import { media } from './media.js'
// «Де ми»: жива карта з рельєфом (MapLibre, власні файли — без сторонніх скриптів), точка дому й вершини Чорногори.
// Тайли: OpenFreeMap (OpenMapTiles, © OpenStreetMap) і рельєф AWS Terrain Tiles — безкоштовні, без ключів.
// Вантажиться лише коли гість дійшов до «Дат» чи «Де ми». Колесо миші карта не забирає — воно гортає екрани;
// на ПК карту можна тягати й крутити, на телефоні свайп лишається свайпом (карта не інтерактивна, є кнопка Google Maps).
import { MAP } from './config.js'
import { reduced } from './util.js'

let map = null, loading = null, flown = false, leashed = false
const ZMIN = 7, ZMAX = 15.5
const fine = matchMedia('(hover: hover) and (pointer: fine)')

function load(src, tag = 'script') {
  return new Promise((ok, fail) => {
    const el = document.createElement(tag)
    if (tag === 'link') { el.rel = 'stylesheet'; el.href = src } else { el.src = src; el.async = true }
    el.onload = ok; el.onerror = fail
    document.head.append(el)
  })
}

// тиха нічна палітра під скло сайту: ліс, луки, вода, дороги — без підписів (підписи — свої, шрифтом Fixel)
function style() {
  const road = (cls, color, w) => ({
    id: `road-${cls.join('-')}`, type: 'line', source: 'omt', 'source-layer': 'transportation',
    filter: ['in', ['get', 'class'], ['literal', cls]],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 8, w[0], 14, w[1], 17, w[2]] },
  })
  return {
    version: 8,
    sources: {
      omt: { type: 'vector', url: MAP.tiles, attribution: '© <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' },
      dem: { type: 'raster-dem', tiles: [MAP.dem], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Рельєф: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS Terrain Tiles</a>' },
      hs: { type: 'raster-dem', tiles: [MAP.dem], encoding: 'terrarium', tileSize: 256, maxzoom: 14 },
    },
    sky: {
      'sky-color': '#6f93b5', 'horizon-color': '#c7d3d8', 'fog-color': '#2b3735',
      'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.25, 'atmosphere-blend': 0.6,
    },
    terrain: { source: 'dem', exaggeration: 1.45 },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#36463c' } },
      { id: 'grass', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'farmland']]], paint: { 'fill-color': '#53654a', 'fill-opacity': 0.9 } },
      { id: 'wood', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': '#2b4536', 'fill-opacity': 0.95 } },
      { id: 'rock', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['rock', 'sand', 'ice']]], paint: { 'fill-color': '#7a8279', 'fill-opacity': 0.85 } },
      { id: 'village', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood']]], paint: { 'fill-color': '#4a524b', 'fill-opacity': 0.55 } },
      { id: 'shade', type: 'hillshade', source: 'hs', paint: { 'hillshade-exaggeration': 0.62, 'hillshade-shadow-color': '#0d1713', 'hillshade-highlight-color': 'rgba(255,250,235,0.32)', 'hillshade-accent-color': '#1a2a22' } },
      { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#2f4f5e' } },
      { id: 'river', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': '#5f8797', 'line-opacity': 0.8, 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.6, 14, 2.2] } },
      road(['track', 'path'], 'rgba(255,255,255,0.16)', [0.2, 0.6, 1.2]),
      road(['minor', 'service'], 'rgba(255,255,255,0.3)', [0.3, 1.2, 3]),
      road(['tertiary', 'secondary'], 'rgba(255,236,214,0.55)', [0.6, 2.2, 6]),
      road(['primary', 'trunk', 'motorway'], 'rgba(255,226,196,0.7)', [0.9, 3, 8]),
      { id: 'house', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 13, paint: { 'fill-color': 'rgba(255,255,255,0.32)' } },
    ],
  }
}

function el(cls, html) {
  const d = document.createElement('div')
  d.className = cls
  d.innerHTML = html
  return d
}

// кадр «дім на передньому плані, Чорногора з Говерлою й Попом Василем на обрії»: дивимось від дому на захід-південний захід
const homeView = () => {
  const narrow = innerWidth < 760
  return {
    center: narrow ? [MAP.home[0] - 0.035, MAP.home[1] - 0.008] : [MAP.home[0] - 0.05, MAP.home[1] - 0.012],
    zoom: narrow ? 10.05 : 11.25, pitch: narrow ? 68 : 73, bearing: narrow ? 253 : 250,
    padding: narrow ? { top: 70, bottom: Math.round(innerHeight * 0.34), left: 0, right: 0 } : { top: 0, bottom: 0, left: Math.round(innerWidth * 0.3), right: 0 },
  }
}

// «Повідок» (власник 10.12: «на ПК обмеж листання в сторони від точки, показаної спочатку»): після прольоту центр карти
// тримається в невеликому овалі навколо центру початкового кадру. Межі — у пікселях на початковому масштабі, тобто це
// ділянка місцевості: наблизили — та сама ділянка. Під нахилом 73° дім на передньому плані: крок уперед сильно зсуває його
// вниз, крок назад — ледь-ледь угору, тому вперед овал коротший, назад довший. Повертати й нахиляти, наближати кнопками
// й подвійним кліком можна, як і раніше.
const SIDE = 105, AHEAD = 100, BACK = 220
const merc = (p) => [(p.lng + 180) / 360, 0.5 - Math.log(Math.tan(Math.PI / 4 + (p.lat * Math.PI) / 360)) / (2 * Math.PI)]
const lnglat = (x, y) => new window.maplibregl.LngLat(x * 360 - 180, (360 / Math.PI) * Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) - 90)
function reach(c) { // 0 — у центрі кадру, 1 — на межі овалу
  const v = homeView(), [hx, hy] = merc({ lng: v.center[0], lat: v.center[1] }), [x, y] = merc(c)
  const k = 512 * 2 ** v.zoom, b = (v.bearing * Math.PI) / 180, dx = x - hx, dy = y - hy
  const f = (dx * Math.sin(b) - dy * Math.cos(b)) * k, r = (dx * Math.cos(b) + dy * Math.sin(b)) * k
  return { e: Math.hypot(f / (f > 0 ? AHEAD : BACK), r / SIDE), hx, hy, dx, dy }
}
function leash(c, zoom) {
  const { e, hx, hy, dx, dy } = reach(c), s = e > 1 ? 1 / e : 1
  return { center: lnglat(hx + dx * s, hy + dy * s), zoom: Math.min(ZMAX, Math.max(ZMIN, +zoom)) }
}
function arm() { // після прольоту; якщо гість устиг потягнути далеко — спершу м'яко повертаємо кадр
  if (leashed || !map) return
  if (reach(map.getCenter()).e <= 1) { leashed = true; map.setTransformConstrain(leash); return }
  map.easeTo({ ...homeView(), duration: 900 }); map.once('moveend', () => { arm(); document.getElementById('map').dataset.arrived = 'true' })
}

export function warm() {
  if (loading) return loading
  loading = (async () => {
    await Promise.all([load('/reference-runtime/vendor/maplibre-gl.css', 'link'), load('/reference-runtime/vendor/maplibre-gl.js')])
    const ml = window.maplibregl
    ml.setWorkerCount(1)
    ml.setWorkerUrl('/reference-runtime/vendor/maplibre-gl-worker.js')
    const node = document.getElementById('map')
    map = new ml.Map({
      container: node, style: style(), attributionControl: false,
      center: [23.59, 48.48], zoom: 9.2, pitch: 35, bearing: 200, maxPitch: 75,
      interactive: fine.matches, scrollZoom: false, keyboard: false, doubleClickZoom: true, touchZoomRotate: false,
      fadeDuration: 150, maxZoom: ZMAX, minZoom: ZMIN,
    })
    map.addControl(new ml.AttributionControl({ compact: true }), innerWidth < 760 ? 'top-right' : 'bottom-right')
    // дім
    const home = el('mk-home', '<span class="mk-lbl"><b>Ґрунь</b><small>Горб, Колочава</small></span><span class="mk-stem"></span><span class="mk-dot"><i></i></span>')
    new ml.Marker({ element: home, anchor: 'bottom' }).setLngLat(MAP.home).addTo(map)
    for (const m of MAP.marks) {
      const e = el(`mk-${m.kind}`, `<span class="mk-t"><b>${m.name}</b>${m.sub ? `<small>${m.sub}</small>` : ''}</span>`)
      new ml.Marker({ element: e, anchor: 'bottom' }).setLngLat(m.at).addTo(map)
    }
    await new Promise((ok) => (map.loaded() ? ok() : map.once('load', ok)))
    // підпис джерел — згорнутою кнопкою «i»: на телефоні (щоб не рядком під шапкою) і там, де рядок заходить під картку
    // «Ми тут» (планшет стоячи: картка 500 px, а вільно праворуч менше за сам рядок)
    const at = node.querySelector('.maplibregl-ctrl-attrib'), card = document.querySelector('.map-card')
    const fold = () => { at?.classList.remove('maplibregl-compact-show'); at?.removeAttribute('open') }
    const clash = () => {
      if (!at || !card) return false
      const a = at.getBoundingClientRect(), c = card.getBoundingClientRect()
      return a.left < c.right + 8 && a.top < c.bottom && a.bottom > c.top
    }
    if (innerWidth < 760 || clash()) fold()
    addEventListener('resize', () => { if (at?.classList.contains('maplibregl-compact-show') && clash()) fold() })
    node.dataset.loaded = 'true'
    return map
  })().catch((e) => { loading = null; throw e })
  return loading
}

// на вході в «Де ми»: перший раз — проліт від Карпат до дому, далі — просто на місці
export async function arrive() {
  try { await warm() } catch { document.documentElement.classList.add('map-fail'); return }
  map.resize()
  const v = homeView()
  if (flown || reduced()) { map.jumpTo(v); flown = true; arm(); return }
  flown = true
  map.jumpTo({ center: [23.60, 48.50], zoom: 9.4, pitch: 30, bearing: 186 })
  map.easeTo({ ...v, duration: 5200, easing: (t) => 1 - Math.pow(1 - t, 3), essential: true })
  map.once('moveend', () => { arm(); document.getElementById('map').dataset.arrived = 'true' })
}

export function zoomBy(d) { if (map) map.easeTo({ zoom: map.getZoom() + d, duration: 500 }) }
export function relayout() { if (map && flown) map.jumpTo(homeView()) }
