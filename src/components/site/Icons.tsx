type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
export const PhoneIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>);
export const SendIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" /><path d="m10 13 4-4" /></svg>);
export const InstaIcon = ({ className }: P) => (<svg {...base} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></svg>);
export const PinIcon = ({ className }: P) => (<svg {...base} className={className}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>);
export const RouteIcon = ({ className }: P) => (<svg {...base} className={className}><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></svg>);
export const ChevronRight = ({ className }: P) => (<svg {...base} className={className}><path d="m9 6 6 6-6 6" /></svg>);
export const ChevronLeft = ({ className }: P) => (<svg {...base} className={className}><path d="m15 6-6 6 6 6" /></svg>);
export const MicIcon = ({ className }: P) => (<svg {...base} className={className}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>);
export const PlayIcon = ({ className }: P) => (<svg viewBox="0 0 24 24" className={className}><path d="M8 5v14l11-7z" fill="currentColor" /></svg>);
export const PauseIcon = ({ className }: P) => (<svg viewBox="0 0 24 24" className={className}><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /></svg>);
export const Logo = ({ className }: P) => (
  <span className={`flex flex-col leading-none ${className ?? ""}`}>
    <span className="font-display text-[19px] font-bold tracking-[0.06em]">ҐРУНЬ</span>
    <span className="mt-1 text-[9px] font-medium tracking-[0.32em] opacity-80">КОЛОЧАВА · КАРПАТИ</span>
  </span>
);
