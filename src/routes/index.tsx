import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import heroAsset from "@/assets/hero.asset.json";
const hero = heroAsset.url;
import porchAsset from "@/assets/porch.asset.json";
const porch = porchAsset.url;
import house1Asset from "@/assets/house1.asset.json";
const house1 = house1Asset.url;
import house2Asset from "@/assets/house2.asset.json";
const house2 = house2Asset.url;
import host from "@/assets/host.webp";
import layersAsset from "@/assets/layers.asset.json";
import forestAsset from "@/assets/forest.asset.json";
import actChanAsset from "@/assets/act-chan.asset.json";
const actChan = actChanAsset.url;
import actHorseAsset from "@/assets/act-horse.asset.json";
const actHorse = actHorseAsset.url;
import actJeepAsset from "@/assets/act-jeep.asset.json";
const actJeep = actJeepAsset.url;
import actRaftAsset from "@/assets/act-raft.asset.json";
const actRaft = actRaftAsset.url;
import actFishAsset from "@/assets/act-fish.asset.json";
const actFish = actFishAsset.url;
import actFoodAsset from "@/assets/act-food.asset.json";
const actFood = actFoodAsset.url;
import { SECTIONS, SITE, mapsUrl, routeUrl } from "@/components/site/data";
import { ChevronLeft, ChevronRight, InstaIcon, Logo, MicIcon, PhoneIcon, PinIcon, RouteIcon, SendIcon } from "@/components/site/Icons";
import { HostAudio } from "@/components/site/HostAudio";
import { BookingCalendar } from "@/components/site/BookingCalendar";

const MapView = lazy(() => import("@/components/site/MapView"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ґрунь — дім з чаном і ватрою в Колочаві, Закарпаття" },
      { name: "description", content: "Весь дім до 18 гостей біля озера Синевир. Чан, ватра, коні, рафтинг і господар Василь, який зустріне, нагодує й спланує відпочинок." },
      { property: "og:title", content: "Ґрунь — свій простір у серці Закарпаття" },
      { property: "og:description", content: "Дім з чаном і ватрою в Колочаві. До 18 гостей, весь дім — ваш." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Bg({ src, eager, dim = "from-ink/70 via-ink/20 to-ink/40" }: { src: string; eager?: boolean; dim?: string }) {
  return (
    <>
      <img src={src} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className="absolute inset-0 h-full w-full object-cover" />
      <div className={`absolute inset-0 bg-linear-to-r ${dim}`} />
    </>
  );
}

function Section({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-section={id} aria-label={SECTIONS.find(s => s.id === id)?.label} className={`relative flex min-h-svh snap-start items-center overflow-hidden ${className}`}>
      {children}
    </section>
  );
}

const Wrap = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative z-10 mx-auto w-full max-w-[1180px] px-6 pb-28 pt-28 scene-wrap ${className}`}>{children}</div>
);

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-ember">{children}</div>;
}

function Header({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3">
      <div className="nav-bar glass mx-auto flex max-w-[1180px] items-center justify-between rounded-full px-6 py-2">
        <a href="#holovna" aria-label="Ґрунь — на головну"><Logo /></a>
        <button aria-label="Меню" onClick={onMenu} className="menu-trigger grid h-10 w-10 place-items-center">
          <span className="grid grid-cols-2 gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-3 w-3 rounded-[3px] bg-foreground" />)}</span>
        </button>
        <div className="flex items-center gap-2">
          <a href={SITE.telegram} target="_blank" rel="noreferrer" aria-label="Telegram" className="grid h-10 w-10 place-items-center rounded-full glass"><SendIcon className="h-5 w-5" /></a>
          <a href={SITE.phoneHref} className="flex h-10 items-center gap-2 rounded-full px-5 text-sm btn-cta"><PhoneIcon className="h-4 w-4" /><span className="hidden sm:inline">Подзвонити</span></a>
        </div>
      </div>
    </header>
  );
}

function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-xl" onClick={onClose}>
      <div className="mx-auto flex h-full max-w-md flex-col justify-center gap-2 px-8">
        {SECTIONS.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} onClick={onClose} className="flex items-baseline gap-4 py-2 text-3xl font-light">
            <span className="text-xs text-ember">0{i + 1}</span>{s.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function Pager({ active, onNext }: { active: number; onNext: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      <div className="relative mx-auto flex max-w-[1180px] items-end justify-between px-0 pb-6 text-sm">
        <span className="font-medium tabular-nums">0{active + 1} / 07</span>
        {active < SECTIONS.length - 1 && (
          <button aria-label="Гортайте далі" onClick={onNext} className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 text-muted-foreground">
            <span className="relative flex h-9 w-5 justify-center rounded-full border border-foreground/60 pt-1.5">
              <span className="h-2 w-0.5 rounded-full bg-foreground motion-safe:animate-[wheel_1.6s_infinite]" />
            </span>
          </button>
        )}
        <div className="flex items-center gap-3"><span>{SECTIONS[active]?.label}</span><span className="h-1.5 w-1.5 rounded-full bg-foreground" /></div>
      </div>
    </div>
  );
}

function Stat({ v, l }: { v: string; l: string }) {
  return (
    <div className="rounded-2xl border border-glass-border bg-glass px-4 py-3">
      <div className="text-2xl font-light">{v}</div>
      <div className="text-xs text-muted-foreground">{l}</div>
    </div>
  );
}

const FLOORS = [
  { n: "01", t: "Нижній поверх", d: "Сауна, чан на терасі та кімната відпочинку з виходом до потічка. Ввечері — пара, зірки і тиша.", img: actChan },
  { n: "02", t: "Середній поверх", d: "Простора вітальня з каміном, велика кухня та довгий стіл, за яким уміщується вся компанія.", img: porch },
  { n: "03", t: "Верхній поверх", d: "Девʼять затишних номерів з власними санвузлами, балкони з видом на Стримбу.", img: house1 },
  { n: "04", t: "Двір", d: "Ватра, мангал, альтанка і гойдалки. Ранкова кава з видом на гори — обов’язкова.", img: house2 },
];

function Complex() {
  const [i, setI] = useState(0);
  const f = FLOORS[i] ?? FLOORS[0]!;
  return (
    <Section id="kompleks">
      <Bg src={porch} dim="from-ink/45 via-ink/35 to-ink/35" />
      <Wrap className="complex-layout">
        <h2 className="complex-title">Умови проживання</h2>
        <img src={i === 0 ? house1 : f.img} alt="Дім у вечірньому сонці" loading="lazy" className="complex-photo-a" />
        <img src={i === 0 ? house2 : porch} alt="Дім серед лісу" loading="lazy" className="complex-photo-b" />
        <div className="complex-card rounded-[28px] glass">
          <div key={i} className="reveal">
            <h3 className="text-3xl font-light">{i === 0 ? "Дім над Колочавою" : f.t}</h3>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{i === 0 ? "Три поверхи на схилі, навколо ліс і гори. Сусідів немає — територія тільки ваша." : f.d}</p>
          </div>
          <div className="mt-7 flex items-center justify-between gap-2">
            <a href="#daty" className="rounded-full px-6 py-3 text-base btn-cta">Забронювати</a>
            <div className="flex gap-2">
              <button aria-label="Назад" onClick={() => setI((i + FLOORS.length - 1) % FLOORS.length)} className="grid h-10 w-10 place-items-center rounded-full bg-glass"><ChevronLeft className="h-4 w-4" /></button>
              <button aria-label="Далі" onClick={() => setI((i + 1) % FLOORS.length)} className="grid h-10 w-10 place-items-center rounded-full bg-glass"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="mt-7 flex justify-center gap-2">{FLOORS.map((x,k) => <button key={x.n} aria-label={x.t} aria-current={k === i} onClick={() => setI(k)} className={`h-1.5 w-1.5 rounded-full ${k === i ? "bg-foreground" : "bg-foreground/30"}`} />)}</div>
        </div>
      </Wrap>
    </Section>
  );
}

const ACTS = [
  { t: "Чан", d: "Гарячий чан з травами під відкритим небом — головний ритуал вечора.", img: actChan },
  { t: "Коні", d: "Прогулянки верхи полонинами з досвідченим провідником.", img: actHorse },
  { t: "Джип або квадро", d: "Виїзд на вершину Стримби і до озера Синевир бездоріжжям.", img: actJeep },
  { t: "Рафтинг", d: "Сплав по Тереблі навесні та на початку літа.", img: actRaft },
  { t: "Риболовля", d: "Форель у гірських потоках — Василь знає найкращі місця.", img: actFish },
  { t: "Сніданок і вечеря", d: "Банош, бограч, грибна юшка, бринза — все домашнє.", img: actFood },
];

function Activities() {
  const [open, setOpen] = useState(0);
  return (
    <Section id="vidpochynok">
      <Bg src={layersAsset.url} dim="from-ink/20 via-ink/20 to-ink/20" />
      <Wrap>
        <Eyebrow>Розважальна програма</Eyebrow>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">Розважальна програма Василя</h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Скажіть, як хочете відпочити, — решту організуємо: провідники, транспорт, кухня.</p>
        </div>
        <div className="flex h-[440px] gap-2 overflow-x-auto no-scrollbar md:overflow-visible">
          {ACTS.map((a, i) => (
            <button key={a.t} onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={() => setOpen(i)}
              className={`group relative h-full shrink-0 overflow-hidden rounded-[24px] border border-glass-border text-left transition-all duration-500 md:shrink ${open === i ? "w-[78vw] md:w-auto md:flex-[3.2]" : "w-[70px] md:w-auto md:flex-1"}`}>
              <img src={a.img} alt={a.t} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/20 to-transparent" />
              <span className="absolute left-4 top-4 text-xs font-medium text-ember">0{i + 1}</span>
              {open === i ? (
                <div className="reveal absolute inset-x-0 bottom-0 p-6">
                  <div className="text-2xl font-light">{a.t}</div>
                  <p className="mt-2 max-w-xs text-sm text-muted-foreground">{a.d}</p>
                </div>
              ) : (
                <div className="absolute bottom-6 left-1/2 origin-center -translate-x-1/2 -rotate-90 whitespace-nowrap text-sm font-medium [transform-origin:center] md:bottom-auto md:top-1/2">{a.t}</div>
              )}
            </button>
          ))}
        </div>
      </Wrap>
    </Section>
  );
}

function Index() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        const idx = SECTIONS.findIndex((s) => s.id === (e.target as HTMLElement).dataset["section"]);
        if (idx >= 0) setActive(idx);
      }
    }, { root: el, threshold: 0.55 });
    el.querySelectorAll("[data-section]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const next = () => {
    const n = SECTIONS[active + 1];
    if (n) document.getElementById(n.id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={root} className="snap-root text-foreground">
      <Header onMenu={() => setMenu(true)} />
      <Menu open={menu} onClose={() => setMenu(false)} />
      <Pager active={active} onNext={next} />

      {/* 01 Головна */}
      <Section id="holovna">
        <Bg src={hero} eager dim="from-ink/10 via-transparent to-transparent" />
        <Wrap>
          <div className="hero-layout reveal">
            <h1><strong>Свій простір</strong><span>У самому серці Карпат</span></h1>
            <div className="hero-proof flex items-center gap-3">
              <div className="flex -space-x-3">
                {[actChan, house1, host].map((src) => <img key={src} src={src} alt="" width="56" height="56" className="h-14 w-14 rounded-full border-2 border-foreground/80 object-cover" />)}
              </div>
              <div className="text-lg leading-tight"><div className="font-medium">до {SITE.guests} гостей</div><div className="mt-2 text-muted-foreground">весь дім Ваш</div></div>
            </div>
            <p className="hero-description">Будинок з чаном і ватрою біля Колочави.<br />Головна цінність — господар {SITE.host}, який зустріне, нагодує та спланує незабутній відпочинок.</p>
            <a href="#daty" className="hero-action inline-flex items-center justify-center rounded-full font-medium btn-cta">Обрати дати</a>
          </div>
        </Wrap>
      </Section>

      {/* 02 Дім */}
      <Section id="dim">
        <Bg src={porch} dim="from-ink/15 via-ink/15 to-ink/15" />
        <Wrap className="house-layout">
          <div className="house-saying"><strong>Тут тільки ви та природа</strong><em>— нічого зайвого…</em></div>
          <div className="house-card rounded-[28px] p-7 glass">
            <h2 className="text-4xl font-light">Весь дім — тільки ваш</h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">Без сусідів і чужих компаній: будинок бронюється лише цілим. Девʼять номерів на двох, балкони з видом на хребет, чан, ватра й альтанка.</p>
            <div className="mt-5 grid grid-cols-4 gap-2">
              <Stat v={String(SITE.rooms)} l="номерів" /><Stat v={String(SITE.guests)} l="гостей" />
              <Stat v={SITE.checkIn} l="заїзд з" /><Stat v={SITE.checkOut} l="виїзд до" />
            </div>
            <div className="mt-5 flex items-center justify-between gap-4 border-t border-glass-border pt-5">
              <div><div className="text-xl font-medium">від {SITE.price}</div><div className="text-xs text-muted-foreground">за ніч — за весь дім</div></div>
              <a href="#daty" className="rounded-full px-6 py-3 text-base font-medium btn-cta">Обрати дати</a>
            </div>
          </div>
        </Wrap>
      </Section>

      {/* 03 Про комплекс */}
      <Complex />

      {/* 04 Господар */}
      <Section id="hospodar">
        <Bg src={forestAsset.url} dim="from-ink/30 via-ink/20 to-ink/20" />
        <Wrap className="host-layout">
          <div className="host-portrait relative mx-auto w-full">
            <img src={host} alt={`${SITE.hostFull} — господар Ґруні`} loading="lazy" className="aspect-[3/4] w-full rounded-[28px] border border-glass-border object-cover" />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl px-2 py-3">
              <div className="text-lg font-medium">{SITE.hostFull}</div>
              <div className="text-xs text-muted-foreground">господар Ґруні</div>
            </div>
          </div>
          <div className="host-panel glass rounded-[28px]">
            <Eyebrow>Господар</Eyebrow>
            <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">{SITE.host} усе<br />зробить сам</h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">Народився в Колочаві, знає кожну стежку до Стримби й Синевиру. Зустріне на в’їзді, розпалить чан, приготує бограч і підкаже, куди податися завтра.</p>
            <div className="mt-8 max-w-lg">
              <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground"><MicIcon className="h-4 w-4" />Послухайте Василя</div>
              <HostAudio />
            </div>
          </div>
        </Wrap>
      </Section>

      {/* 05 Відпочинок */}
      <Activities />

      {/* 06 Бронювання */}
      <Section id="daty">
        <Bg src={hero} dim="from-ink/20 via-ink/20 to-ink/20" />
        <Wrap className="grid items-center gap-10 lg:grid-cols-[1fr_440px]">
          <div>
            <Eyebrow>Бронювання</Eyebrow>
            <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">Оберіть ваші дні<br />відпочинку</h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">Позначте заїзд і виїзд у календарі, і ми підтвердимо бронь у Telegram. Або просто зателефонуйте.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={SITE.telegram} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium btn-cta"><SendIcon className="h-4 w-4" />Бронь в Telegram</a>
              <a href={SITE.phoneHref} className="flex items-center gap-2 rounded-full px-6 py-3 text-sm glass"><PhoneIcon className="h-4 w-4" />{SITE.phone}</a>
              <a href={SITE.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full px-6 py-3 text-sm glass"><InstaIcon className="h-4 w-4" />@grun.kolochava</a>
            </div>
          </div>
          <BookingCalendar />
        </Wrap>
      </Section>

      {/* 07 Де ми */}
      <Section id="de-my" className="bg-ink">
        <ClientOnly fallback={<div className="absolute inset-0 bg-ink" />}>
          <Suspense fallback={<div className="absolute inset-0 bg-ink" />}><MapView /></Suspense>
        </ClientOnly>
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-ink/80 via-ink/20 to-transparent" />
        <Wrap className="pointer-events-none">
          <div className="pointer-events-auto max-w-md rounded-[28px] p-7 glass">
            <Eyebrow>Де ми</Eyebrow>
            <h2 className="text-4xl font-light leading-[1.1]">А Ви ще чомусь не тут?</h2>
            <div className="mt-6 flex gap-3 text-sm leading-relaxed">
              <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
              <div>{SITE.address}<div className="mt-1 text-muted-foreground">14 км до озера Синевир · 3 год від Ужгорода</div></div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={routeUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium btn-cta"><RouteIcon className="h-4 w-4" />Прокласти маршрут</a>
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="rounded-full px-5 py-3 text-sm bg-glass border border-glass-border">Google Maps</a>
            </div>
          </div>
        </Wrap>
      </Section>
    </div>
  );
}
