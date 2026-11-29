import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { STORES, type Point, type Store } from './data'
import { useApp } from './store'

export function Logo({ size = 22, invert = false }: { size?: number; invert?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 select-none" aria-label="RUN">
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
        <rect width="24" height="24" rx="7" fill={invert ? '#fff' : '#0b0b0c'} />
        <path d="M7 16.5 12.2 7.5h2.6L9.6 16.5z M12.4 16.5l5.2-9h-2.2l-5.2 9z" fill="#ff4f1a" />
      </svg>
      <span className={`font-display font-extrabold tracking-tight ${invert ? 'text-white' : 'text-ink'}`} style={{ fontSize: size * 0.95, letterSpacing: '-0.04em' }}>
        RUN
      </span>
    </span>
  )
}

export function Avatar({ initials, hue, size = 40, ring = false }: { initials: string; hue: number; size?: number; ring?: boolean }) {
  return (
    <span
      className={`inline-grid place-items-center rounded-full font-display font-semibold text-white shrink-0 ${ring ? 'ring-2 ring-white shadow' : ''}`}
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(140deg, hsl(${hue} 70% 58%), hsl(${hue + 25} 60% 38%))` }}
    >
      {initials}
    </span>
  )
}

export function Button({ children, onClick, variant = 'primary', className = '', disabled, type = 'button' }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'accent' | 'ghost' | 'soft' | 'danger'; className?: string; disabled?: boolean; type?: 'button' | 'submit'
}) {
  const v = {
    primary: 'bg-ink text-white hover:bg-black active:scale-[.98]',
    accent: 'bg-run text-white hover:bg-run-deep active:scale-[.98] shadow-[0_8px_24px_-8px_rgba(255,79,26,.6)]',
    ghost: 'bg-transparent text-ink hover:bg-black/5',
    soft: 'bg-white text-ink border border-line hover:border-ink/30 active:scale-[.98]',
    danger: 'bg-white text-red-600 border border-red-200 hover:bg-red-50',
  }[variant]
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={`min-h-12 px-5 rounded-2xl font-medium text-[15px] transition-all duration-150 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center gap-2 ${v} ${className}`}>
      {children}
    </button>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label="Close" className="absolute inset-0 bg-black/35 animate-fade" onClick={onClose} />
      <div role="dialog" aria-label={title} className="relative bg-white rounded-t-[28px] max-h-[88%] overflow-y-auto no-scrollbar animate-sheet pb-[max(20px,env(safe-area-inset-bottom))]">
        <div className="sticky top-0 bg-white/95 backdrop-blur px-5 pt-3 pb-2 z-10">
          <div className="mx-auto w-9 h-1 rounded-full bg-line mb-3" />
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
            <button onClick={onClose} className="w-9 h-9 grid place-items-center rounded-full bg-paper hover:bg-line" aria-label="Close"><X size={18} /></button>
          </div>
        </div>
        <div className="px-5 pb-2">{children}</div>
      </div>
    </div>
  )
}

export function Toasts() {
  const { toasts } = useApp()
  return (
    <div className="fixed top-4 inset-x-0 z-[60] flex flex-col items-center gap-2 pointer-events-none px-4">
      {toasts.map(t => (
        <div key={t.id} className="animate-rise pointer-events-auto bg-ink text-white text-sm rounded-full pl-3 pr-4 py-2.5 shadow-xl flex items-center gap-2 max-w-sm">
          <span className={`w-2 h-2 rounded-full ${t.tone === 'ok' ? 'bg-emerald-400' : t.tone === 'warn' ? 'bg-amber-400' : 'bg-run'}`} />
          {t.text}
        </div>
      ))}
    </div>
  )
}

export function Pill({ children, tone = 'mute' }: { children: ReactNode; tone?: 'mute' | 'run' | 'ok' | 'warn' | 'ink' | 'red' }) {
  const c = {
    mute: 'bg-paper text-mute', run: 'bg-run-soft text-run-deep', ok: 'bg-emerald-50 text-emerald-700',
    warn: 'bg-amber-50 text-amber-700', ink: 'bg-ink text-white', red: 'bg-red-50 text-red-600',
  }[tone]
  return <span className={`inline-flex items-center gap-1 text-[12px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${c}`}>{children}</span>
}

/* ---------- Map ---------- */

// Manhattan-style route through the street grid between waypoints.
export function routeThrough(points: Point[]): Point[] {
  const out: Point[] = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i]
    out.push({ x: b.x, y: a.y }, b)
  }
  return out
}

export function pointAlong(path: Point[], t: number): Point {
  const segs = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y))
  const total = segs.reduce((a, b) => a + b, 0) || 1
  let d = Math.min(1, Math.max(0, t)) * total
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? Math.min(1, d / segs[i]) : 0
      return { x: path[i].x + (path[i + 1].x - path[i].x) * k, y: path[i].y + (path[i + 1].y - path[i].y) * k }
    }
    d -= segs[i]
  }
  return path[path.length - 1]
}

const H_STREETS = [
  { y: 70, name: 'Rue Sainte-Catherine O' },
  { y: 104, name: 'Boul. René-Lévesque O' },
  { y: 180, name: 'Rue Notre-Dame O' },
  { y: 218, name: 'Rue Wellington' },
]
const V_STREETS = [
  { x: 120, name: 'Rue Guy' }, { x: 170, name: 'Rue de la Montagne' }, { x: 210, name: 'Rue Peel' },
  { x: 290, name: 'Robert-Bourassa' }, { x: 334, name: 'Rue McGill' },
]

export function MapView({ path, runner, stores = [], className = '', showAllStores = false, highlight, extraPins = [], onStore, home }: {
  path?: Point[]; runner?: Point; stores?: Store[]; className?: string; showAllStores?: boolean; highlight?: string; extraPins?: Point[]; onStore?: (id: string) => void; home?: Point
}) {
  const { dest } = useApp()
  const H = home ?? dest.pos
  const shown = showAllStores ? STORES : stores
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={`block w-full h-full ${className}`} role="img" aria-label="Map of Downtown Montréal and Griffintown">
      <defs>
        <pattern id="blocks" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#efede7" />
          <rect x="2" y="2" width="16" height="16" rx="2" fill="#e7e4dc" />
        </pattern>
        <filter id="pinShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity=".25" />
        </filter>
      </defs>
      <rect width="400" height="300" fill="url(#blocks)" />
      {/* Mount Royal foothills and Square Dorchester */}
      <path d="M0 0h150c-10 20-40 34-80 36C40 38 14 30 0 22z" fill="#dfe8d6" />
      <rect x="226" y="84" width="34" height="14" rx="3" fill="#d8e5cf" />
      {/* Ville-Marie expressway */}
      <path d="M0 146 C120 138 260 150 400 138" stroke="#d9d5cc" strokeWidth="9" fill="none" />
      <path d="M0 146 C120 138 260 150 400 138" stroke="#fff" strokeWidth="1" strokeDasharray="6 6" fill="none" opacity=".8" />
      {/* Lachine Canal */}
      <path d="M0 262 C70 250 120 268 180 258 S300 244 400 256 L400 276 C300 266 240 280 180 278 S70 270 0 282z" fill="#bcd6ee" />
      <path d="M0 300 L0 292 C120 286 260 300 400 288 L400 300z" fill="#c8def2" />
      {H_STREETS.map(s => <line key={s.y} x1="0" x2="400" y1={s.y} y2={s.y} stroke="#fff" strokeWidth="4" />)}
      {V_STREETS.map(s => <line key={s.x} y1="0" y2="300" x1={s.x} x2={s.x} stroke="#fff" strokeWidth="4" />)}
      {H_STREETS.map(s => <text key={s.name} x="6" y={s.y - 4} fontSize="6.5" fill="#9a968c" fontFamily="Inter">{s.name}</text>)}
      <text x="300" y="42" fontSize="10" fontWeight="600" fill="#8f8a7e" fontFamily="Inter Tight">Downtown</text>
      <text x="40" y="206" fontSize="10" fontWeight="600" fill="#8f8a7e" fontFamily="Inter Tight">Griffintown</text>
      <text x="230" y="272" fontSize="6.5" fill="#6f93b8" fontFamily="Inter" fontStyle="italic">Canal de Lachine</text>

      {path && (
        <>
          <polyline points={path.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#0b0b0c" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" opacity=".12" />
          <polyline points={path.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#0b0b0c" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 5" />
        </>
      )}

      {shown.map(s => (
        <g key={s.id} transform={`translate(${s.pos.x},${s.pos.y})`} filter="url(#pinShadow)" className={onStore ? 'cursor-pointer' : ''} onClick={() => onStore?.(s.id)}>
          <circle r={highlight === s.id ? 8 : 6} fill={highlight === s.id ? '#0b0b0c' : '#fff'} stroke="#0b0b0c" strokeWidth="1.5" />
          <circle r="2.2" fill={highlight === s.id ? '#ff4f1a' : '#0b0b0c'} />
        </g>
      ))}
      {extraPins.map((p, i) => (
        <g key={i} transform={`translate(${p.x},${p.y})`} filter="url(#pinShadow)"><rect x="-5" y="-5" width="10" height="10" rx="3" fill="#0b0b0c" /></g>
      ))}

      {/* Home */}
      <g transform={`translate(${H.x},${H.y})`} filter="url(#pinShadow)">
        <circle r="9" fill="#ff4f1a" opacity=".18" />
        <path d="M-6 1 0-5 6 1v6h-12z" fill="#ff4f1a" stroke="#fff" strokeWidth="1.2" />
      </g>

      {runner && (
        <g transform={`translate(${runner.x},${runner.y})`}>
          <circle r="7" fill="#ff4f1a" className="pulse-ring" style={{ transformOrigin: 'center', transformBox: 'fill-box' }} />
          <circle r="7.5" fill="#ff4f1a" stroke="#fff" strokeWidth="2.5" filter="url(#pinShadow)" />
          <path d="M-2.5 2.5 0.5-2.8h1.6L-0.9 2.5z" fill="#fff" />
        </g>
      )}
    </svg>
  )
}

export function Stars({ value, onChange, size = 28 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} role="radio" aria-checked={value === n} aria-label={`${n} stars`} onClick={() => onChange?.(n)} className="p-1">
          <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill={n <= value ? '#ff4f1a' : '#e8e6e1'} /></svg>
        </button>
      ))}
    </div>
  )
}
