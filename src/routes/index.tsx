import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import hero from "@/assets/hero.webp";
import porch from "@/assets/porch.webp";
import house1 from "@/assets/house1.webp";
import house2 from "@/assets/house2.webp";
import host from "@/assets/host.webp";
import actChan from "@/assets/act-chan.webp";
import actHorse from "@/assets/act-horse.webp";
import actJeep from "@/assets/act-jeep.webp";
import actRaft from "@/assets/act-raft.webp";
import actFish from "@/assets/act-fish.webp";
import actFood from "@/assets/act-food.webp";
import { SECTIONS, SITE, mapsUrl, routeUrl } from "@/components/site/data";
import { ChevronLeft, ChevronRight, InstaIcon, Logo, MicIcon, PhoneIcon, PinIcon, RouteIcon, SendIcon } from "@/components/site/Icons";
import { HostAudio } from "@/components/site/HostAudio";
import { BookingCalendar } from "@/components/site/BookingCalendar";

const MapView = lazy(() => import("@/components/site/MapView"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ґрунь — дім з чаном і ватрою в Колочаві, Закарпаття" },
      { name: "description", content: "Весь дім до 16 гостей біля озера Синевир. Чан, ватра, коні, рафтинг і господар Василь, який зустріне, нагодує й спланує відпочинок." },
      { property: "og:title", content: "Ґрунь — свій простір у серці Закарпаття" },
      { property: "og:description", content: "Дім з чаном і ватрою в Колочаві. До 16 гостей, весь дім — ваш." },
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
    <section id={id} data-section={id} className={`relative flex min-h-svh snap-start items-center overflow-hidden ${className}`}>
      {children}
    </section>
  );
}

const Wrap = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative z-10 mx-auto w-full max-w-[1180px] px-6 pb-28 pt-28 ${className}`}>{children}</div>
);

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-ember">{children}</div>;
}

function Header({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-6 py-5">
        <a href="#holovna" aria-label="Ґрунь — на головну"><Logo /></a>
        <nav className="hidden items-center gap-1 rounded-full px-2 py-1.5 glass lg:flex">
          {SECTIONS.slice(1).map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full px-4 py-2 text-[13px] font-medium transition hover:bg-glass-strong">{s.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={SITE.phoneHref} aria-label="Зателефонувати" className="hidden h-11 w-11 place-items-center rounded-full glass sm:grid"><PhoneIcon className="h-5 w-5" /></a>
          <a href={SITE.telegram} target="_blank" rel="noreferrer" className="flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium btn-cta"><SendIcon className="h-4 w-4" /><span className="hidden sm:inline">Бронь в Telegram</span><span className="sm:hidden">Бронь</span></a>
          <button aria-label="Меню" onClick={onMenu} className="grid h-11 w-11 place-items-center rounded-full glass lg:hidden">
            <span className="grid grid-cols-2 gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-[2px] bg-foreground" />)}</span>
          </button>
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
      <div className="mx-auto flex max-w-[1180px] items-end justify-between px-6 pb-6">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium tabular-nums">0{active + 1} <span className="text-muted-foreground">/ 07</span></span>
          <span className="h-px w-10 bg-foreground/50" />
          <span className="text-muted-foreground">{SECTIONS[active]?.label}</span>
        </div>
        {active < SECTIONS.length - 1 && (
          <button onClick={onNext} className="pointer-events-auto flex items-center gap-3 text-sm text-muted-foreground">
            Гортайте далі
            <span className="relative flex h-9 w-6 justify-center rounded-full border border-foreground/60 pt-1.5">
              <span className="h-2 w-0.5 rounded-full bg-foreground motion-safe:animate-[wheel_1.6s_infinite]" />
            </span>
          </button>
        )}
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
  { n: "03", t: "Верхній поверх", d: "Вісім затишних номерів з власними санвузлами, балкони з видом на Стримбу.", img: house1 },
  { n: "04", t: "Двір", d: "Ватра, мангал, альтанка і гойдалки. Ранкова кава з видом на гори — обов’язкова.", img: house2 },
];

function Complex() {
  const [i, setI] = useState(0);
  const f = FLOORS[i] ?? FLOORS[0]!;
  return (
    <Section id="kompleks">
      <Bg src={house2} dim="from-ink/85 via-ink/50 to-ink/30" />
      <Wrap className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <Eyebrow>Про комплекс</Eyebrow>
          <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">Дім над<br />Колочавкою</h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">Три поверхи на схилі над гірською річкою. Кожен — окремий світ: внизу пара й вода, посередині — тепло каміна, нагорі — сон і гори у вікні.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {FLOORS.map((x, k) => (
              <button key={x.n} onClick={() => setI(k)} className={`rounded-full px-4 py-2 text-sm transition ${k === i ? "bg-foreground text-ink" : "glass"}`}>{x.t}</button>
            ))}
          </div>
        </div>
        <div key={i} className="reveal overflow-hidden rounded-[28px] glass">
          <img src={f.img} alt={f.t} loading="lazy" className="h-[300px] w-full object-cover md:h-[360px]" />
          <div className="flex items-start gap-5 p-6">
            <span className="text-4xl font-extralight text-ember">{f.n}</span>
            <div className="flex-1">
              <div className="text-lg font-medium">{f.t}</div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </div>
            <div className="flex gap-2">
              <button aria-label="Назад" onClick={() => setI((i + FLOORS.length - 1) % FLOORS.length)} className="grid h-10 w-10 place-items-center rounded-full bg-glass"><ChevronLeft className="h-4 w-4" /></button>
              <button aria-label="Далі" onClick={() => setI((i + 1) % FLOORS.length)} className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-ink"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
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
      <Bg src={hero} dim="from-ink/85 via-ink/60 to-ink/50" />
      <Wrap>
        <Eyebrow>Розважальна програма</Eyebrow>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">Відпочинок,<br />який складе Василь</h2>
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
        <Bg src={hero} eager dim="from-ink/75 via-ink/25 to-transparent" />
        <Wrap>
          <div className="reveal max-w-2xl">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex -space-x-3">
                {[actChan, house1, host].map((s) => <img key={s} src={s} alt="" className="h-11 w-11 rounded-full border-2 border-foreground/80 object-cover" />)}
              </div>
              <div className="text-sm leading-tight"><div className="font-medium">до {SITE.guests} гостей</div><div className="text-muted-foreground">весь дім Ваш</div></div>
            </div>
            <h1 className="text-5xl font-light leading-[1.05] tracking-tight md:text-7xl">Свій простір у самому серці Закарпаття</h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground">Будинок з чаном і ватрою в Колочаві, неподалік озера Синевир. Головна цінність — господар {SITE.host}, який зустріне, нагодує та спланує незабутній відпочинок.</p>
            <a href="#daty" className="mt-10 inline-flex items-center gap-3 rounded-full py-4 pl-8 pr-6 text-base font-medium btn-cta">Обрати дати <ChevronRight className="h-5 w-5" /></a>
          </div>
        </Wrap>
      </Section>

      {/* 02 Дім */}
      <Section id="dim">
        <Bg src={porch} dim="from-ink/85 via-ink/40 to-ink/20" />
        <Wrap className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Eyebrow>Дім</Eyebrow>
            <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">Весь дім —<br />тільки ваш</h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">Ніяких сусідів за стіною: бронюєте весь будинок для своєї родини чи компанії друзів. Чан, сауна, ватра і двір — лише для вас.</p>
          </div>
          <div className="rounded-[28px] p-6 glass">
            <div className="grid grid-cols-2 gap-3">
              <Stat v={String(SITE.rooms)} l="номерів" />
              <Stat v={String(SITE.guests)} l="гостей" />
              <Stat v={SITE.checkIn} l="заїзд з" />
              <Stat v={SITE.checkOut} l="виїзд до" />
            </div>
            <div className="mt-5 flex items-end justify-between gap-4 border-t border-glass-border pt-5">
              <div><div className="text-3xl font-light">{SITE.price}</div><div className="text-xs text-muted-foreground">за ніч — за весь дім</div></div>
              <a href="#daty" className="rounded-full px-6 py-3 text-sm font-medium btn-cta">Перевірити дати</a>
            </div>
          </div>
        </Wrap>
      </Section>

      {/* 03 Про комплекс */}
      <Complex />

      {/* 04 Господар */}
      <Section id="hospodar">
        <Bg src={house1} dim="from-ink/90 via-ink/70 to-ink/60" />
        <Wrap className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative mx-auto w-full max-w-[420px]">
            <img src={host} alt={`${SITE.hostFull} — господар Ґруні`} loading="lazy" className="aspect-[3/4] w-full rounded-[28px] border border-glass-border object-cover" />
            <div className="absolute -bottom-5 left-5 right-5 rounded-2xl px-5 py-3 glass">
              <div className="text-lg font-medium">{SITE.hostFull}</div>
              <div className="text-xs text-muted-foreground">господар · 20 років у горах</div>
            </div>
          </div>
          <div>
            <Eyebrow>Господар</Eyebrow>
            <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">{SITE.host} —<br />душа цього дому</h2>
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
        <Bg src={porch} dim="from-ink/90 via-ink/70 to-ink/50" />
        <Wrap className="grid items-center gap-10 lg:grid-cols-[1fr_440px]">
          <div>
            <Eyebrow>Бронювання</Eyebrow>
            <h2 className="text-4xl font-light leading-[1.1] md:text-6xl">Оберіть дати —<br />дім чекає</h2>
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
