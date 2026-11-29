import { useEffect, useState, type ReactNode } from 'react'
import { Bike, LayoutDashboard, Smartphone } from 'lucide-react'
import { AppProvider, useApp } from './store'
import CustomerApp from './customer'
import RunnerApp from './runner'
import AdminDashboard from './admin'
import { Logo, Toasts } from './ui'
import { STAGES } from './data'

type Mode = 'customer' | 'runner' | 'ops'
const MODES: { id: Mode; label: string; short: string; icon: typeof Bike }[] = [
  { id: 'customer', label: 'Customer app', short: 'Customer', icon: Smartphone },
  { id: 'runner', label: 'Runner app', short: 'Runner', icon: Bike },
  { id: 'ops', label: 'Founders dashboard', short: 'Founders', icon: LayoutDashboard },
]

const readHash = (): Mode => {
  const h = location.hash.replace('#', '')
  return h === 'runner' || h === 'ops' ? h : 'customer'
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
      <Toasts />
    </AppProvider>
  )
}

function useWide() {
  const q = '(min-width: 1280px)'
  const [wide, setWide] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q)
    const f = () => setWide(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return wide
}

function Shell() {
  const [mode, setMode] = useState<Mode>(readHash)
  const wide = useWide()
  useEffect(() => {
    const f = () => setMode(readHash())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  const choose = (m: Mode) => { setMode(m); try { history.replaceState(null, '', `#${m}`) } catch { /* sandboxed */ } }
  const phones = mode !== 'ops'

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-30 h-[52px] sm:h-16 shrink-0 bg-paper/85 backdrop-blur border-b border-line flex items-center justify-between gap-3 px-3 sm:px-6">
        <div className="hidden sm:flex items-center gap-3">
          <Logo size={22} />
          <span className="text-[13px] text-mute hidden md:inline">Prototype · Montréal 2027</span>
        </div>
        <nav className="flex-1 sm:flex-none grid grid-cols-3 p-1 bg-white border border-line rounded-2xl" aria-label="Prototype views">
          {MODES.map(({ id, label, short, icon: I }) => (
            <button key={id} onClick={() => choose(id)} aria-current={mode === id}
              className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 min-h-9 sm:min-h-10 rounded-xl text-[13px] sm:text-[14px] font-medium transition-colors ${mode === id ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}>
              <I size={15} /> <span className="sm:hidden">{short}</span><span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </nav>
        <span className="hidden lg:block w-[180px]" />
      </header>

      {/* Phones stay mounted so missions keep running while you switch views. */}
      <div className={phones ? 'flex-1 flex min-w-0' : 'hidden'}>
        <Pitch />
        <div className="flex-1 min-w-0 flex items-start justify-center gap-8 sm:py-8 sm:px-6">
          <Phone show={mode === 'customer' || wide} label={wide ? 'Customer' : undefined}><CustomerApp /></Phone>
          <Phone show={mode === 'runner' || wide} label={wide ? 'Runner' : undefined}><RunnerApp /></Phone>
        </div>
      </div>
      {mode === 'ops' && <div className="flex-1"><AdminDashboard /></div>}
    </div>
  )
}

function Phone({ children, show, label }: { children: ReactNode; show: boolean; label?: string }) {
  return (
    <div className={show ? 'w-full min-w-0 sm:w-auto flex flex-col items-center gap-3' : 'hidden'}>
      {label && <p className="text-[13px] font-medium text-mute">{label}</p>}
      <div className="relative w-full h-[calc(100dvh-52px)] sm:w-[390px] sm:h-[min(820px,calc(100dvh-150px))] sm:min-h-[640px] sm:rounded-[52px] sm:border-[10px] sm:border-ink sm:shadow-[0_40px_80px_-30px_rgba(0,0,0,.45)] overflow-hidden bg-paper [transform:translateZ(0)]">
        <div className="hidden sm:block absolute top-2 left-1/2 -translate-x-1/2 w-[110px] h-[30px] rounded-full bg-ink z-50" />
        <div className="h-full w-full min-w-0 sm:pt-8">{children}</div>
      </div>
    </div>
  )
}

function Pitch() {
  const { active } = useApp()
  const steps = [
    ['Ask', 'Type anything: “a USB-C cable, 2 m”, or “croissants and flowers” for two stops.'],
    ['Match', 'RUN reads the request, scans nearby shops and prices it: closest, cheapest, or your pick.'],
    ['Confirm', 'Set a maximum budget and substitution rules. Card is held, not charged.'],
    ['Run', 'Accept the mission in the Runner app to drive it yourself, or let it play out.'],
  ]
  return (
    <aside className="hidden lg:flex flex-col w-[360px] shrink-0 px-8 py-10 border-r border-line">
      <h1 className="font-display text-[44px] leading-[1.02] font-bold tracking-[-0.04em]">Anything.<br />Anywhere.<br /><span className="text-run">Now.</span></h1>
      <p className="mt-4 text-[16px] text-mute leading-relaxed">RUN sends a local runner to buy or pick up anything from any shop in Griffintown and Downtown Montréal, delivered in about 25 minutes.</p>
      <ol className="mt-8 space-y-5">
        {steps.map(([t, d], i) => (
          <li key={t} className="flex gap-3">
            <span className="w-7 h-7 rounded-full bg-ink text-white grid place-items-center text-[13px] font-semibold shrink-0">{i + 1}</span>
            <div><p className="font-semibold text-[15px]">{t}</p><p className="text-[14px] text-mute leading-snug">{d}</p></div>
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-2xl bg-white border border-line p-4">
        <p className="text-[12px] text-mute">Live mission</p>
        <p className="font-medium text-[15px] mt-0.5">{active ? `${active.id} · ${active.stage < 0 ? 'Matching' : STAGES[active.stage].label}` : 'None yet: make a request'}</p>
      </div>
      <p className="mt-auto pt-8 text-[12px] text-mute">Interactive prototype. Merchants, runners, prices and metrics are fictional sample data, not business commitments.</p>
    </aside>
  )
}
