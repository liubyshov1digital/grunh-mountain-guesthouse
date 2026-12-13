import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "./Icons";

const TRACKS = [
  { title: "Про ваш відпочинок", dur: "0:14", text: "Добрий день! Я Василь. Приїжджайте до нас у Ґрунь — зустріну, нагодую, а далі разом складемо програму, щоб кожен день був інакший." },
  { title: "Про гори", dur: "0:10", text: "Від нас видно Стримбу і Негровець. Поведу стежками, які знаю з дитинства, і покажу озеро Синевир на світанку." },
  { title: "Про кухню", dur: "0:13", text: "Готуємо самі: банош на вершках, бограч у казані на вогні, грибна юшка і свіжа бринза від сусідів." },
];

function Wave({ seed, progress }: { seed: number; progress: number }) {
  const bars = Array.from({ length: 42 }, (_, i) => 4 + Math.abs(Math.sin(i * 1.7 + seed) * 18) + ((i * 7 + seed) % 5));
  return (
    <div className="hidden h-6 items-center gap-[3px] sm:flex">
      {bars.map((h, i) => (
        <span key={i} style={{ height: `${h}px` }} className={`w-[2px] rounded-full ${i / bars.length < progress ? "bg-ember" : "bg-foreground/45"}`} />
      ))}
    </div>
  );
}

export function HostAudio() {
  const [playing, setPlaying] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); window.speechSynthesis?.cancel(); }, []);

  const toggle = (i: number) => {
    const synth = window.speechSynthesis;
    if (timer.current) window.clearInterval(timer.current);
    synth?.cancel();
    if (playing === i) { setPlaying(null); setProgress(0); return; }
    const t = TRACKS[i];
    if (!t) return;
    setPlaying(i); setProgress(0);
    const total = t.text.length * 70;
    const start = Date.now();
    timer.current = window.setInterval(() => {
      const p = (Date.now() - start) / total;
      if (p >= 1) { if (timer.current) window.clearInterval(timer.current); setPlaying(null); setProgress(0); } else setProgress(p);
    }, 100);
    if (synth) {
      const u = new SpeechSynthesisUtterance(t.text);
      u.lang = "uk-UA"; u.rate = 0.95;
      synth.speak(u);
    }
  };

  return (
    <div className="space-y-2">
      {TRACKS.map((t, i) => (
        <div key={t.title} className="flex items-center gap-4 rounded-full border border-glass-border bg-glass px-2 py-1.5">
          <button aria-label={playing === i ? `Пауза: ${t.title}` : `Слухати: ${t.title}`} onClick={() => toggle(i)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground text-ink">
            {playing === i ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{t.title}</div>
            <div className="text-xs text-muted-foreground">{t.dur}</div>
          </div>
          <div className="pr-3"><Wave seed={i * 3 + 1} progress={playing === i ? progress : 0} /></div>
        </div>
      ))}
    </div>
  );
}
