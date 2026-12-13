import { useEffect, useMemo, useState } from "react";
import { SITE } from "./data";
import { ChevronLeft, ChevronRight } from "./Icons";

const MONTHS = ["Січень","Лютий","Березень","Квітень","Травень","Червень","Липень","Серпень","Вересень","Жовтень","Листопад","Грудень"];
const DOW = ["пн","вт","ср","чт","пт","сб","нд"];
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
// Demo booked nights relative to today's month
const BOOKED_OFFSETS = [[0, 19], [0, 20], [0, 26], [0, 27], [0, 31], [1, 1], [1, 2], [1, 9], [1, 10]];

export function BookingCalendar() {
  const [today, setToday] = useState<Date | null>(null);
  const [view, setView] = useState<{ y: number; m: number } | null>(null);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);

  useEffect(() => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    setToday(t); setView({ y: t.getFullYear(), m: t.getMonth() });
  }, []);

  const booked = useMemo(() => {
    const s = new Set<string>();
    if (!today) return s;
    for (const [mo, d] of BOOKED_OFFSETS) {
      const dt = new Date(today.getFullYear(), today.getMonth() + (mo ?? 0), d ?? 1);
      if (dt.getDate() === d) s.add(key(dt));
    }
    return s;
  }, [today]);

  if (!view || !today) return <div className="h-[420px] rounded-[28px] glass" />;

  const first = new Date(view.y, view.m, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array<null>(offset).fill(null), ...Array.from({ length: days }, (_, i) => new Date(view.y, view.m, i + 1))];
  const canPrev = view.y > today.getFullYear() || view.m > today.getMonth();
  const shift = (n: number) => { const d = new Date(view.y, view.m + n, 1); setView({ y: d.getFullYear(), m: d.getMonth() }); };

  const rangeHasBooked = (a: Date, b: Date) => {
    for (let d = new Date(a); d < b; d.setDate(d.getDate() + 1)) if (booked.has(key(d))) return true;
    return false;
  };
  const pick = (d: Date) => {
    if (!from || to || d <= from) { if (!booked.has(key(d))) { setFrom(d); setTo(null); } return; }
    if (rangeHasBooked(from, d)) { setFrom(booked.has(key(d)) ? null : d); setTo(null); return; }
    setTo(d);
  };
  const nights = from && to ? Math.round((to.getTime() - from.getTime()) / 86400000) : 0;
  const fmt = (d: Date) => `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
  const msg = from && to ? `Добрий день! Хочу забронювати Ґрунь з ${fmt(from)} по ${fmt(to)} (${nights} ноч.)` : "";

  return (
    <div className="overflow-hidden rounded-[28px] glass">
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <button aria-label="Попередній місяць" disabled={!canPrev} onClick={() => shift(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-glass disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          <div className="text-lg font-light">{MONTHS[view.m]} {view.y}</div>
          <button aria-label="Наступний місяць" onClick={() => shift(1)} className="grid h-9 w-9 place-items-center rounded-full bg-glass"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] uppercase">
          {DOW.map((d, i) => <div key={d} className={`py-2 ${i > 4 ? "text-ember" : "text-muted-foreground"}`}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const past = d < today;
            const isBooked = booked.has(key(d));
            const isEdge = (from && +d === +from) || (to && +d === +to);
            const inRange = from && to && d > from && d < to;
            const isToday = +d === +today;
            return (
              <button key={key(d)} disabled={past || isBooked} onClick={() => pick(d)}
                className={`mx-auto grid h-10 w-10 place-items-center rounded-full text-[15px] transition
                ${past ? "opacity-35" : "font-medium"} ${isBooked ? "line-through opacity-40" : ""}
                ${isEdge ? "bg-foreground text-ink" : inRange ? "bg-foreground/25" : "hover:bg-glass-strong"}
                ${isToday && !isEdge ? "ring-1 ring-foreground/70" : ""}`}>
                {d.getDate()}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex gap-5 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-px w-3 bg-foreground/60" />зайнято</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-foreground" />ваші ночі</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-glass-border px-5 py-3">
        <div className="min-w-0">
          <div className="text-sm font-medium">
            {!from ? "Коли заїжджаєте?" : !to ? "Коли виїжджаєте?" : `${fmt(from)} — ${fmt(to)} · ${nights} ноч.`}
          </div>
          <div className="text-xs text-muted-foreground">
            {from && to ? `Разом ${(nights * SITE.priceNum).toLocaleString("uk-UA")} ₴ · весь дім` : `Весь дім · ${SITE.price} за ніч`}
          </div>
        </div>
        <a aria-disabled={!to} href={to ? `${SITE.telegram}?text=${encodeURIComponent(msg)}` : undefined} target="_blank" rel="noreferrer"
          className={`flex shrink-0 items-center gap-1 rounded-full px-6 py-3 text-sm btn-cta ${to ? "" : "pointer-events-none opacity-50"}`}>
          Далі <ChevronRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
