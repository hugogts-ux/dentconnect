import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bell, Cable, Check, ChevronRight, Clock, Croissant, CreditCard, Flower2, Globe, Home as HomeIcon,
  MapPin, MessageCircle, Package, Phone, Pill as PillIcon, Receipt, RefreshCw, Search, ShieldCheck, ShoppingBasket, Sparkles, Star,
  Store as StoreIcon, Umbrella, User, Wallet, Zap, ListOrdered, X, Send, Bike,
} from 'lucide-react'
import {
  analyze, cad, CATEGORIES, EXAMPLES, HOME, HOME_ADDRESS, HOME_AREA, pick, quote, RECENT, RUNNER_START, STAGES, STORES, storeById,
  type CategoryId, type MatchedItem, type Strategy,
} from './data'
import { useApp, stageDuration, type Order, type Substitution } from './store'
import { Avatar, Button, Logo, MapView, Pill, pointAlong, routeThrough, Sheet, Stars } from './ui'

type Screen = 'home' | 'match' | 'confirm' | 'track' | 'activity' | 'account'

const CAT_ICON: Record<CategoryId, typeof Cable> = {
  groceries: ShoppingBasket, bakery: Croissant, pharmacy: PillIcon, electronics: Cable, flowers: Flower2, convenience: Umbrella, parcel: Package, anything: Sparkles,
}
const CAT_TINT: Record<CategoryId, string> = {
  groceries: '#e7f3e4', bakery: '#f7ecdc', pharmacy: '#e6eef8', electronics: '#ecebf6', flowers: '#f8e6ea', convenience: '#f1efe6', parcel: '#efe8df', anything: '#fff0ea',
}

const clock = (ms: number) => new Date(ms).toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false })

export default function CustomerApp() {
  const { active } = useApp()
  const [screen, setScreen] = useState<Screen>('home')
  const [request, setRequest] = useState('')
  const [items, setItems] = useState<MatchedItem[]>([])

  const start = (text: string) => {
    if (!text.trim()) return
    setRequest(text.trim())
    setItems(analyze(text))
    setScreen('match')
  }

  const tab = screen === 'activity' || screen === 'account' ? screen : 'home'
  const showNav = screen === 'home' || screen === 'activity' || screen === 'account'

  return (
    <div className="relative h-full w-full min-w-0 flex flex-col bg-paper overflow-hidden">
      <div className="flex-1 min-h-0 relative">
        {screen === 'home' && <HomeScreen onSubmit={start} onTrack={() => setScreen('track')} />}
        {screen === 'match' && <MatchScreen request={request} items={items} onBack={() => setScreen('home')} onContinue={(sel) => { setSelection(sel); setScreen('confirm') }} />}
        {screen === 'confirm' && <ConfirmScreen request={request} items={items} onBack={() => setScreen('match')} onPlaced={() => setScreen('track')} />}
        {screen === 'track' && <TrackScreen onBack={() => setScreen('home')} onDone={() => setScreen('home')} />}
        {screen === 'activity' && <ActivityScreen onTrack={() => setScreen('track')} onRepeat={start} />}
        {screen === 'account' && <AccountScreen />}
      </div>
      {showNav && (
        <nav className="shrink-0 bg-white/90 backdrop-blur border-t border-line grid grid-cols-3 pb-[max(6px,env(safe-area-inset-bottom))]">
          {([['home', 'Home', HomeIcon], ['activity', 'Activity', ListOrdered], ['account', 'Account', User]] as const).map(([id, label, I]) => (
            <button key={id} onClick={() => setScreen(id)} className={`relative flex flex-col items-center gap-0.5 pt-2.5 pb-1.5 text-[11px] font-medium ${tab === id ? 'text-ink' : 'text-mute'}`}>
              <I size={21} strokeWidth={tab === id ? 2.3 : 1.8} />
              {label}
              {id === 'activity' && active && <span className="absolute top-2 right-[calc(50%-16px)] w-2 h-2 rounded-full bg-run" />}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

// Selection is shared between Match and Confirm through a module-level ref to keep props short.
let selection: { strategy: Strategy; chosen: Record<string, string> } = { strategy: 'closest', chosen: {} }
const setSelection = (s: typeof selection) => { selection = s }

function useTypewriter(words: string[]) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  useEffect(() => {
    const w = words[i]
    const h = setTimeout(() => {
      if (n < w.length + 18) setN(n + 1)
      else { setN(0); setI((i + 1) % words.length) }
    }, n < w.length ? 55 : 90)
    return () => clearTimeout(h)
  }, [i, n, words])
  return words[i].slice(0, n)
}

/* ---------------- Home ---------------- */

function HomeScreen({ onSubmit, onTrack }: { onSubmit: (t: string) => void; onTrack: () => void }) {
  const { active, t, now } = useApp()
  const [text, setText] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)
  const typed = useTypewriter(EXAMPLES)

  const chooseCategory = (prompt: string) => {
    if (prompt) setText(prompt)
    ref.current?.focus()
  }

  return (
    <div className="h-full overflow-y-auto no-scrollbar">
      <header className="px-5 pt-[max(18px,env(safe-area-inset-top))] flex items-center justify-between">
        <Logo size={24} />
        <div className="flex items-center gap-2">
          <button className="w-10 h-10 grid place-items-center rounded-full bg-white border border-line" aria-label="Notifications"><Bell size={18} /></button>
          <Avatar initials="AM" hue={210} size={40} />
        </div>
      </header>

      <button className="mx-5 mt-4 flex items-center gap-2.5 text-left group" aria-label="Change delivery address">
        <span className="w-9 h-9 rounded-full bg-run-soft grid place-items-center text-run"><MapPin size={17} /></span>
        <span className="min-w-0">
          <span className="block text-[12px] text-mute">{t('deliverTo')} · Montréal</span>
          <span className="flex items-center gap-1 text-[15px] font-medium truncate">{HOME_ADDRESS} <ChevronRight size={15} className="text-mute shrink-0" /></span>
        </span>
      </button>

      {active && (
        <button onClick={onTrack} className="mx-5 mt-4 w-[calc(100%-40px)] flex items-center gap-3 bg-ink text-white rounded-2xl p-3.5 text-left animate-rise">
          <span className="relative w-10 h-10 rounded-xl bg-run grid place-items-center shrink-0">
            <Bike size={19} />
            <span className="absolute inset-0 rounded-xl bg-run pulse-ring" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] text-white/60">{active.id} · live</span>
            <span className="block text-[15px] font-medium truncate">{active.stage < 0 ? 'Finding your runner…' : STAGES[active.stage].label}</span>
          </span>
          <ArrowRight size={18} />
        </button>
      )}

      <section className="px-5 pt-7">
        <h1 className="font-display text-[38px] leading-[1.02] font-bold tracking-[-0.035em] text-balance">{t('whatDoYouNeed')}</h1>
        <p className="mt-2 text-mute text-[15px]">A runner buys it and brings it to you. Any shop, any item.</p>

        <form onSubmit={e => { e.preventDefault(); onSubmit(text) }} className="mt-5 bg-white rounded-[24px] border border-line shadow-[0_1px_0_rgba(0,0,0,.02),0_12px_40px_-18px_rgba(0,0,0,.18)] p-2 focus-within:border-ink/40 transition-colors">
          <div className="relative">
            <textarea
              ref={ref}
              id="request"
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSubmit(text) } }}
              rows={3}
              aria-label="Describe what you need"
              className="w-full resize-none bg-transparent px-3 pt-3 text-[18px] leading-snug outline-none placeholder:text-transparent"
              placeholder="Describe what you need"
            />
            {!text && (
              <span className="pointer-events-none absolute left-3 top-3 text-[18px] leading-snug text-[#b3afa6]">
                “{typed}<span className="inline-block w-[2px] h-[18px] bg-run align-[-3px] ml-0.5 animate-pulse" />”
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 px-1 pb-1">
            <span className="flex items-center gap-1.5 text-[12px] text-mute pl-2">
              <span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-ok pulse-ring" /><span className="relative w-2 h-2 rounded-full bg-ok" /></span>
              6 nearby · ~24 min
            </span>
            <Button type="submit" variant="accent" disabled={!text.trim()} className="!min-h-11 !rounded-[16px] !px-4 whitespace-nowrap shrink-0">
              {t('getItForMe')} <ArrowRight size={17} />
            </Button>
          </div>
        </form>

        <div className="mt-3 -mx-5 px-5 flex gap-2 overflow-x-auto no-scrollbar">
          {EXAMPLES.map(e => (
            <button key={e} onClick={() => onSubmit(e)} className="shrink-0 text-[13px] px-3 py-2 rounded-full bg-white border border-line hover:border-ink/30 transition-colors">
              {e}
            </button>
          ))}
        </div>
      </section>

      <section className="px-5 pt-8">
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {CATEGORIES.map(c => {
            const I = CAT_ICON[c.id]
            return (
              <button key={c.id} onClick={() => chooseCategory(c.prompt)} className="flex flex-col items-center gap-1.5 group">
                <span className="w-full aspect-square max-w-[72px] rounded-[20px] grid place-items-center transition-transform group-active:scale-95" style={{ background: CAT_TINT[c.id] }}>
                  <I size={24} strokeWidth={1.7} />
                </span>
                <span className="text-[12px] font-medium text-center leading-tight">{c.label}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="px-5 pt-8">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-[19px] font-semibold tracking-tight">Recent requests</h2>
        </div>
        <div className="mt-3 bg-white rounded-[22px] border border-line divide-y divide-line">
          {RECENT.map(r => (
            <button key={r.text} onClick={() => onSubmit(r.text)} className="w-full flex items-center gap-3 p-3.5 text-left hover:bg-paper/60 transition-colors first:rounded-t-[22px] last:rounded-b-[22px]">
              <span className="w-10 h-10 rounded-xl bg-paper grid place-items-center text-mute"><RefreshCw size={16} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium truncate">{r.text}</span>
                <span className="block text-[12px] text-mute truncate">{r.store} · {r.when}</span>
              </span>
              <span className="text-[13px] tnum text-mute">{cad(r.total)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="pt-8">
        <div className="px-5 flex items-end justify-between">
          <h2 className="font-display text-[19px] font-semibold tracking-tight">Nearby shops</h2>
          <span className="text-[12px] text-mute">Griffintown & Downtown</span>
        </div>
        <div className="mt-3 px-5 flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
          {STORES.filter(s => s.km < 1).concat(STORES.filter(s => s.km >= 1).slice(0, 3)).map(s => {
            const I = CAT_ICON[s.category]
            return (
              <button key={s.id} onClick={() => chooseCategory(`Something from ${s.name}`)} className="snap-start shrink-0 w-[168px] bg-white rounded-[22px] border border-line p-3 text-left hover:border-ink/25 transition-colors">
                <span className="block h-[84px] rounded-[16px] relative overflow-hidden" style={{ background: CAT_TINT[s.category] }}>
                  <I size={44} strokeWidth={1.2} className="absolute right-3 bottom-2 opacity-70" />
                  <span className="absolute left-2 top-2 text-[11px] font-medium bg-white/85 rounded-full px-2 py-0.5 tnum">{s.km} km</span>
                </span>
                <span className="block mt-2.5 text-[14px] font-semibold leading-tight truncate">{s.name}</span>
                <span className="flex items-center gap-1 mt-0.5 text-[12px] text-mute">
                  <Star size={11} className="fill-current" /> {s.rating} · {s.hours.replace('Open ', '')}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="px-5 pt-8 pb-8">
        <div className="rounded-[22px] bg-ink text-white p-5 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-10 w-44 h-44 rounded-full bg-run/90 blur-2xl opacity-40" />
          <p className="font-display text-[22px] font-semibold tracking-tight leading-tight relative">Now live in Griffintown<br />and Downtown.</p>
          <p className="mt-2 text-[13px] text-white/65 relative">Old Montréal, Plateau and Mile End are next. Runners 7 am to midnight, every day.</p>
          <p className="mt-3 text-[12px] text-white/45 relative">Clock {clock(now)} · Prototype data</p>
        </div>
      </section>
    </div>
  )
}

/* ---------------- Matching ---------------- */

const STEPS = ['Understanding your request', 'Searching 14 shops nearby', 'Checking stock and prices', 'Building your quote']

function MatchScreen({ request, items, onBack, onContinue }: { request: string; items: MatchedItem[]; onBack: () => void; onContinue: (s: typeof selection) => void }) {
  const [step, setStep] = useState(0)
  const [strategy, setStrategy] = useState<Strategy>('closest')
  const [chosen, setChosen] = useState<Record<string, string>>({})

  useEffect(() => {
    if (step >= STEPS.length) return
    const h = setTimeout(() => setStep(s => s + 1), 620)
    return () => clearTimeout(h)
  }, [step])
  const done = step >= STEPS.length

  const picked = items.map(i => ({ item: i, option: pick(i, strategy, chosen[i.id]) }))
  const q = quote(picked.map(p => ({ option: p.option, category: p.item.category })))
  const pickedStores = picked.map(p => storeById(p.option.storeId))

  return (
    <div className="h-full flex flex-col">
      <TopBar title="Your mission" onBack={onBack} />
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6">
        <div className="bg-white rounded-[22px] border border-line p-4">
          <p className="text-[12px] text-mute">You asked</p>
          <p className="font-display text-[20px] font-semibold tracking-tight leading-snug mt-0.5">“{request}”</p>
          {!done ? (
            <ul className="mt-4 space-y-2.5">
              {STEPS.map((s, i) => (
                <li key={s} className={`flex items-center gap-2.5 text-[14px] transition-opacity ${i <= step ? 'opacity-100' : 'opacity-30'}`}>
                  <span className={`w-5 h-5 rounded-full grid place-items-center ${i < step ? 'bg-ink text-white' : 'border border-line'}`}>
                    {i < step ? <Check size={12} strokeWidth={3} /> : i === step ? <span className="w-2 h-2 rounded-full bg-run animate-pulse" /> : null}
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3 flex flex-wrap gap-1.5 animate-fade">
              <Pill tone="run"><Sparkles size={11} /> {items.length > 1 ? `${items.length} stops detected` : items[0].custom ? 'Custom request' : 'Matched'}</Pill>
              {items.map(i => <Pill key={i.id}>{CATEGORIES.find(c => c.id === i.category)?.label ?? 'Parcel'}</Pill>)}
              <Pill>{STORES.length} shops scanned</Pill>
            </div>
          )}
        </div>

        {!done ? (
          <div className="mt-4 space-y-3">
            <div className="h-44 rounded-[22px] shimmer" />
            <div className="h-24 rounded-[22px] shimmer" />
          </div>
        ) : (
          <div className="animate-rise">
            <div className="mt-4 h-44 rounded-[22px] overflow-hidden border border-line">
              <MapView path={routeThrough([...pickedStores.map(s => s.pos), HOME])} stores={items.flatMap(i => i.options.map(o => storeById(o.storeId)))} highlight={pickedStores[0].id} extraPins={pickedStores.slice(1).map(s => s.pos)} />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1 p-1 bg-white border border-line rounded-2xl" role="radiogroup" aria-label="Store preference">
              {([['closest', 'Closest'], ['cheapest', 'Cheapest'], ['specific', 'Choose shop']] as const).map(([id, l]) => (
                <button key={id} role="radio" aria-checked={strategy === id} onClick={() => setStrategy(id)}
                  className={`min-h-10 rounded-xl text-[14px] font-medium transition-colors ${strategy === id ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}>{l}</button>
              ))}
            </div>

            {picked.map(({ item, option }, idx) => {
              const I = CAT_ICON[item.category]
              const cheapest = Math.min(...item.options.map(o => o.price))
              const closest = Math.min(...item.options.map(o => o.km))
              return (
                <div key={item.id} className="mt-4">
                  {items.length > 1 && <p className="text-[12px] text-mute mb-1.5">Stop {idx + 1}</p>}
                  <div className="bg-white rounded-[22px] border border-line p-4">
                    <div className="flex gap-3">
                      <span className="w-14 h-14 rounded-2xl grid place-items-center shrink-0" style={{ background: CAT_TINT[item.category] }}><I size={24} strokeWidth={1.6} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] text-mute">Suggested product</p>
                        <p className="font-semibold text-[16px] leading-tight">{item.product}</p>
                        <p className="text-[13px] text-mute mt-0.5">{item.detail}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[12px] text-mute">Est.</p>
                        <p className="font-display font-semibold text-[17px] tnum">{option.price ? cad(option.price) : 'Free'}</p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2">
                      {item.options.map(o => {
                        const s = storeById(o.storeId)
                        const sel = o.storeId === option.storeId
                        return (
                          <button key={o.storeId} onClick={() => { setStrategy('specific'); setChosen(c => ({ ...c, [item.id]: o.storeId })) }}
                            className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${sel ? 'border-ink bg-paper/60' : 'border-line hover:border-ink/30'}`}>
                            <span className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 ${sel ? 'border-ink' : 'border-line'}`}>{sel && <span className="w-2.5 h-2.5 rounded-full bg-ink" />}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-medium truncate">{s.name}</span>
                              <span className="block text-[12px] text-mute truncate">{s.address} · {s.km} km · {o.mins} min</span>
                              <span className="flex gap-1 mt-1">
                                {o.km === closest && <Pill tone="ink">Closest</Pill>}
                                {o.price === cheapest && item.options.some(x => x.price !== cheapest) && <Pill tone="ok">Cheapest</Pill>}
                              </span>
                            </span>
                            <span className="text-[14px] font-medium tnum">{o.price ? cad(o.price) : '—'}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })}

            <PriceCard q={q} className="mt-4" />
          </div>
        )}
      </div>
      {done && (
        <div className="shrink-0 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-paper border-t border-line animate-fade">
          <Button variant="primary" className="w-full" onClick={() => onContinue({ strategy, chosen })}>
            Continue · {cad(q.total)} <ArrowRight size={17} />
          </Button>
        </div>
      )}
    </div>
  )
}

function PriceCard({ q, className = '' }: { q: ReturnType<typeof quote>; className?: string }) {
  const { now } = useApp()
  return (
    <div className={`bg-white rounded-[22px] border border-line p-4 ${className}`}>
      <Row l="Products (estimate)" r={cad(q.subtotal)} />
      {q.taxes > 0 && <Row l="Taxes GST + QST (est.)" r={cad(q.taxes)} />}
      <Row l={<span className="flex items-center gap-1">Delivery & service fee {q.stops > 1 && <Pill>{q.stops} stops</Pill>}</span>} r={cad(q.fee)} />
      <div className="h-px bg-line my-2.5" />
      <Row l={<span className="font-semibold text-ink">Estimated total</span>} r={<span className="font-display font-semibold text-[18px]">{cad(q.total)}</span>} />
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-run-soft text-run-deep px-3 py-2.5 text-[13px] font-medium">
        <Clock size={15} /> Arrives in about {q.mins} min · by {clock(now + q.mins * 60000)}
      </div>
    </div>
  )
}

function Row({ l, r }: { l: React.ReactNode; r: React.ReactNode }) {
  return <div className="flex items-center justify-between py-1 text-[14px] text-mute"><span>{l}</span><span className="tnum text-ink">{r}</span></div>
}

function TopBar({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  return (
    <div className="shrink-0 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-3">
      <button onClick={onBack} className="w-11 h-11 grid place-items-center rounded-full hover:bg-black/5" aria-label="Back"><ArrowLeft size={20} /></button>
      <h2 className="font-display text-[17px] font-semibold tracking-tight flex-1">{title}</h2>
      {right}
    </div>
  )
}

/* ---------------- Confirm ---------------- */

function ConfirmScreen({ request, items, onBack, onPlaced }: { request: string; items: MatchedItem[]; onBack: () => void; onPlaced: () => void }) {
  const { place, toast, t } = useApp()
  const picked = useMemo(() => items.map(i => ({ item: i, option: pick(i, selection.strategy, selection.chosen[i.id]) })), [items])
  const q = quote(picked.map(p => ({ option: p.option, category: p.item.category })))
  const goods = q.subtotal + q.taxes
  const minBudget = Math.max(10, Math.ceil(goods))
  const maxBudget = Math.max(minBudget + 20, Math.ceil(goods * 1.5 / 5) * 5)
  const [budget, setBudget] = useState(() => Math.min(maxBudget, Math.ceil((goods * 1.15) / 5) * 5 || 25))
  const [sub, setSub] = useState<Substitution>('ask')
  const [note, setNote] = useState('')

  const confirm = () => {
    place({
      request, items: picked.map(p => ({ product: p.item.product, detail: p.item.detail, category: p.item.category, option: p.option, custom: p.item.custom })),
      quote: q, budget, substitution: sub, note,
    })
    toast('Mission confirmed. Finding your runner.', 'ok')
    onPlaced()
  }

  return (
    <div className="h-full flex flex-col">
      <TopBar title="Confirm mission" onBack={onBack} />
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6 space-y-4">
        <div className="bg-white rounded-[22px] border border-line divide-y divide-line">
          {picked.map(({ item, option }) => {
            const s = storeById(option.storeId)
            const I = CAT_ICON[item.category]
            return (
              <div key={item.id} className="p-4 flex gap-3">
                <span className="w-12 h-12 rounded-2xl grid place-items-center shrink-0" style={{ background: CAT_TINT[item.category] }}><I size={22} strokeWidth={1.6} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[15px] leading-tight">{item.product}</p>
                  <p className="text-[13px] text-mute mt-0.5 flex items-center gap-1"><StoreIcon size={12} /> {s.name} · {s.area}</p>
                </div>
                <span className="text-[14px] tnum">{option.price ? cad(option.price) : 'Free'}</span>
              </div>
            )
          })}
          <div className="p-4 flex gap-3 items-center">
            <span className="w-12 h-12 rounded-2xl grid place-items-center bg-run-soft text-run shrink-0"><MapPin size={20} /></span>
            <div className="min-w-0">
              <p className="text-[12px] text-mute">Deliver to</p>
              <p className="font-medium text-[15px] truncate">{HOME_ADDRESS}</p>
              <p className="text-[12px] text-mute">{HOME_AREA} · Leave with concierge if absent</p>
            </div>
          </div>
        </div>

        <PriceCard q={q} />

        <div className="bg-white rounded-[22px] border border-line p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="budget" className="font-semibold text-[15px]">Maximum purchase budget</label>
            <span className="font-display font-semibold text-[20px] tnum">{cad(budget)}</span>
          </div>
          <input id="budget" type="range" min={minBudget} max={maxBudget} step={1} value={budget} onChange={e => setBudget(+e.target.value)}
            className="w-full mt-3 accent-[#ff4f1a] h-6" />
          <div className="flex justify-between text-[12px] text-mute tnum"><span>{cad(minBudget)}</span><span>{cad(maxBudget)}</span></div>
          <p className="mt-2 text-[13px] text-mute">Your runner never spends more than this without asking. You pay the receipt amount plus the fee, nothing else.</p>
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4">
          <p className="font-semibold text-[15px]">If it’s unavailable</p>
          <div className="mt-3 space-y-2" role="radiogroup" aria-label="Substitution preference">
            {([
              ['ask', 'Message me first', 'Runner sends photos of alternatives'],
              ['best', 'Best match', 'Runner picks the closest equivalent within budget'],
              ['none', 'Don’t substitute', 'Skip the item and refund it'],
            ] as const).map(([id, l, d]) => (
              <button key={id} role="radio" aria-checked={sub === id} onClick={() => setSub(id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-colors ${sub === id ? 'border-ink bg-paper/60' : 'border-line hover:border-ink/30'}`}>
                <span className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 ${sub === id ? 'border-ink' : 'border-line'}`}>{sub === id && <span className="w-2.5 h-2.5 rounded-full bg-ink" />}</span>
                <span><span className="block text-[14px] font-medium">{l}</span><span className="block text-[12px] text-mute">{d}</span></span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4">
          <label htmlFor="note" className="font-semibold text-[15px]">Note for your runner</label>
          <textarea id="note" value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Brand, colour, size, door code…"
            className="mt-2 w-full resize-none rounded-xl bg-paper px-3 py-2.5 text-[16px] outline-none focus:ring-2 focus:ring-ink/10" />
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-paper grid place-items-center"><CreditCard size={18} /></span>
          <div className="flex-1">
            <p className="text-[14px] font-medium">Visa •••• 4821</p>
            <p className="text-[12px] text-mute">Hold of {cad(budget + q.fee)} · released after delivery</p>
          </div>
          <ShieldCheck size={18} className="text-ok" />
        </div>
      </div>
      <div className="shrink-0 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-paper border-t border-line">
        <Button variant="accent" className="w-full" onClick={confirm}><Zap size={17} className="fill-current" /> {t('confirm')} · {cad(q.total)}</Button>
      </div>
    </div>
  )
}

/* ---------------- Tracking ---------------- */

// Share of the total ETA that each stage represents, used to count the clock down.
const SHARE = [0.05, 0.3, 0.25, 0.05, 0.35]

export function useRunnerPosition(order: Order | undefined, now: number) {
  if (!order) return { pos: RUNNER_START, path: [] as { x: number; y: number }[], t: 0 }
  const stores = order.items.map(i => storeById(i.option.storeId).pos)
  const path = routeThrough([RUNNER_START, ...stores, HOME])
  const leg1 = routeThrough([RUNNER_START, ...stores])
  const leg2 = routeThrough([stores[stores.length - 1], HOME])
  const dur = order.controlled ? 9000 : stageDuration(order.stage)
  const t = Math.min(1, (now - order.stageAt) / dur)
  const s = order.stage
  const pos = s <= 0 ? RUNNER_START : s === 1 ? pointAlong(leg1, t) : s <= 3 ? stores[stores.length - 1] : s === 4 ? pointAlong(leg2, t) : HOME
  return { pos, path, t }
}

function TrackScreen({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { active, now, cancel, toast, setStage, update, bumpDelivered } = useApp()
  const [chat, setChat] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [rating, setRating] = useState(5)
  const [tip, setTip] = useState(3)
  const order = active
  const { pos, path, t } = useRunnerPosition(order, now)

  if (!order) {
    return (
      <div className="h-full flex flex-col">
        <TopBar title="Tracking" onBack={onBack} />
        <div className="flex-1 grid place-items-center text-center px-8">
          <div>
            <p className="font-display text-xl font-semibold">No live mission</p>
            <p className="text-mute mt-1 text-[14px]">Ask for anything from the home screen.</p>
            <Button className="mt-5" onClick={onBack}>Make a request</Button>
          </div>
        </div>
      </div>
    )
  }

  const s = order.stage
  const remaining = s >= 5 ? 0 : Math.max(1, Math.round(order.quote.mins * (SHARE.slice(Math.max(0, s) + 1).reduce((a, b) => a + b, 0) + (SHARE[Math.max(0, s)] ?? 0) * (1 - (s < 0 ? 0 : t)))))
  const store = storeById(order.items[0].option.storeId)
  const canCancel = s < 2
  const receipt = order.actualGoods ?? Math.round((order.quote.subtotal + order.quote.taxes) * 100) / 100

  const skip = () => {
    const next = s + 1
    setStage(order.id, next)
    if (next === 5) bumpDelivered(order.quote.fee)
  }

  return (
    <div className="h-full relative bg-[#efede7]">
      <div className="absolute inset-x-0 top-0 h-[52%]">
        <MapView path={path} runner={s >= 0 ? pos : undefined} stores={order.items.map(i => storeById(i.option.storeId))} highlight={store.id} />
        <div className="absolute inset-x-0 top-0 p-3 pt-[max(12px,env(safe-area-inset-top))] flex items-center justify-between">
          <button onClick={onBack} className="w-11 h-11 grid place-items-center rounded-full bg-white shadow-md" aria-label="Back"><ArrowLeft size={20} /></button>
          <span className="bg-white shadow-md rounded-full px-3.5 py-2 text-[13px] font-medium tnum flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-run animate-pulse" /> {s >= 5 ? 'Delivered' : `${remaining} min · ${clock(now + remaining * 60000)}`}
          </span>
        </div>
        {s < 0 && (
          <div className="absolute inset-0 grid place-items-center bg-paper/60 backdrop-blur-[2px] animate-fade">
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto">
                <span className="absolute inset-0 rounded-full bg-run/40 pulse-ring" />
                <span className="absolute inset-0 rounded-full bg-run/30 pulse-ring" style={{ animationDelay: '.6s' }} />
                <span className="absolute inset-4 rounded-full bg-run grid place-items-center text-white"><Search size={22} /></span>
              </div>
              <p className="mt-4 font-display font-semibold text-[17px]">Finding your runner</p>
              <p className="text-[13px] text-mute">6 runners within 1 km</p>
            </div>
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 top-[48%] bg-white rounded-t-[28px] shadow-[0_-12px_40px_-20px_rgba(0,0,0,.3)] flex flex-col">
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-6">
          <div className="mx-auto w-9 h-1 rounded-full bg-line mb-4" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] text-mute">{order.id} · {store.name}{order.items.length > 1 ? ` + ${order.items.length - 1}` : ''}</p>
              <h2 key={s} className="font-display text-[26px] font-bold tracking-tight leading-tight animate-rise">{s < 0 ? 'Matching…' : STAGES[s].label}</h2>
              <p className="text-[14px] text-mute">{s < 0 ? 'Usually under a minute' : s === 2 ? `Looking for ${order.items[0].product.split('·')[0].trim()}` : STAGES[s].sub}</p>
            </div>
            {s < 5 && (
              <button onClick={skip} className="shrink-0 text-[12px] font-medium px-2.5 py-1.5 rounded-full bg-paper text-mute hover:text-ink" title="Prototype control">Skip ›</button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-6 gap-1" aria-label="Progress">
            {STAGES.map((_, i) => (
              <span key={i} className="h-1.5 rounded-full bg-line overflow-hidden">
                <span className="block h-full bg-run transition-all duration-500" style={{ width: i < s ? '100%' : i === s ? (s === 5 ? '100%' : `${Math.max(12, t * 100)}%`) : '0%' }} />
              </span>
            ))}
          </div>

          {s >= 0 && (
            <div className="mt-5 flex items-center gap-3 animate-rise">
              <Avatar initials={order.runner.initials} hue={order.runner.hue} size={52} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[16px]">{order.runner.name}</p>
                <p className="text-[13px] text-mute flex items-center gap-1 whitespace-nowrap overflow-hidden"><Star size={12} className="fill-current text-run shrink-0" /> {order.runner.rating} · {order.runner.missions} missions · {order.runner.vehicle}</p>
              </div>
              <button onClick={() => setChat(true)} className="w-11 h-11 rounded-full bg-paper grid place-items-center hover:bg-line" aria-label="Chat with runner"><MessageCircle size={19} /></button>
              <button onClick={() => toast('Calling through a masked number…')} className="w-11 h-11 rounded-full bg-paper grid place-items-center hover:bg-line" aria-label="Call runner"><Phone size={18} /></button>
            </div>
          )}

          {s >= 3 && s < 5 && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3 animate-rise">
              <Receipt size={18} className="text-emerald-700" />
              <p className="text-[13px] text-emerald-800 flex-1">Receipt uploaded · <span className="font-semibold tnum">{cad(receipt)}</span> of your {cad(order.budget)} budget</p>
            </div>
          )}

          <ol className="mt-5 relative">
            {STAGES.map((st, i) => {
              const state = i < s ? 'done' : i === s ? 'now' : 'next'
              return (
                <li key={st.key} className="flex gap-3 pb-3.5 last:pb-0 relative">
                  {i < STAGES.length - 1 && <span className={`absolute left-[9px] top-5 bottom-0 w-[2px] ${i < s ? 'bg-ink' : 'bg-line'}`} />}
                  <span className={`relative z-10 w-5 h-5 rounded-full grid place-items-center shrink-0 ${state === 'done' ? 'bg-ink text-white' : state === 'now' ? 'bg-run text-white' : 'bg-white border-2 border-line'}`}>
                    {state === 'done' && <Check size={11} strokeWidth={3} />}
                    {state === 'now' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <div className="-mt-0.5">
                    <p className={`text-[14px] ${state === 'next' ? 'text-mute' : 'font-medium'}`}>{st.label}</p>
                    {state === 'now' && <p className="text-[12px] text-mute">{st.sub}</p>}
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="mt-5 rounded-2xl border border-line p-4 text-[14px]">
            <p className="font-semibold mb-2">Mission details</p>
            {order.items.map(i => <Row key={i.product} l={i.product} r={i.option.price ? cad(i.option.price) : 'Free'} />)}
            <Row l="Max budget" r={cad(order.budget)} />
            <Row l="If unavailable" r={{ ask: 'Message me', best: 'Best match', none: 'No substitute' }[order.substitution]} />
            <Row l="Fee" r={cad(order.quote.fee)} />
          </div>

          {canCancel && (
            <button onClick={() => setConfirmCancel(true)} className="mt-4 w-full min-h-11 rounded-2xl text-[14px] font-medium text-red-600 hover:bg-red-50">
              Cancel mission · free before shopping starts
            </button>
          )}
          {order.controlled && s < 5 && <p className="mt-3 text-center text-[12px] text-mute">Live: driven from the Runner app</p>}
        </div>
      </div>

      <ChatSheet open={chat} onClose={() => setChat(false)} order={order} />

      <Sheet open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel this mission?">
        <p className="text-[14px] text-mute">{order.runner.name.split(' ')[0]} hasn’t started shopping, so cancelling is free. The hold on your card is released right away.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="soft" onClick={() => setConfirmCancel(false)}>Keep it</Button>
          <Button variant="danger" onClick={() => { cancel(order.id); setConfirmCancel(false); toast('Mission cancelled. No charge.'); onBack() }}>Cancel mission</Button>
        </div>
      </Sheet>

      <Sheet open={s === 5 && order.rating === undefined} onClose={() => { update(order.id, { rating: 0 }); onDone() }} title="Delivered">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-run text-white grid place-items-center"><Check size={30} strokeWidth={3} /></div>
          <p className="mt-3 font-display text-[22px] font-bold tracking-tight">Done in {order.quote.mins} min.</p>
          <p className="text-[14px] text-mute">Charged {cad(receipt + order.quote.fee)} · receipt in Activity</p>
          <div className="mt-4 flex justify-center"><Stars value={rating} onChange={setRating} /></div>
          <p className="mt-4 text-[13px] text-mute">Tip {order.runner.name.split(' ')[0]} · 100% goes to your runner</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {[0, 2, 3, 5].map(n => (
              <button key={n} onClick={() => setTip(n)} className={`min-h-11 rounded-xl text-[14px] font-medium border tnum ${tip === n ? 'bg-ink text-white border-ink' : 'border-line'}`}>{n ? cad(n) : 'None'}</button>
            ))}
          </div>
          <Button variant="primary" className="w-full mt-5" onClick={() => { update(order.id, { rating, tip }); toast('Thanks! Rating sent.', 'ok'); onDone() }}>Done</Button>
        </div>
      </Sheet>
    </div>
  )
}

function ChatSheet({ open, onClose, order }: { open: boolean; onClose: () => void; order: Order }) {
  const first = order.runner.name.split(' ')[0]
  const [msgs, setMsgs] = useState<{ me: boolean; text: string }[]>([
    { me: false, text: `Hi, I’m ${first}! I’ve got your mission and I’m heading to ${storeById(order.items[0].option.storeId).name} now.` },
  ])
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, open])
  const send = (t: string) => {
    if (!t.trim()) return
    setMsgs(m => [...m, { me: true, text: t }])
    setText('')
    const replies = ['Perfect, noted!', 'Got it. I’ll send a photo before I pay.', 'No problem, I’ll keep it within your budget.', 'On it!']
    setTimeout(() => setMsgs(m => [...m, { me: false, text: replies[Math.floor(Math.random() * replies.length)] }]), 1300)
  }
  return (
    <Sheet open={open} onClose={onClose} title={`Chat with ${first}`}>
      <div className="space-y-2 min-h-[220px]">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.me ? 'justify-end' : 'justify-start'} animate-rise`}>
            <p className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-[14px] ${m.me ? 'bg-ink text-white rounded-br-md' : 'bg-paper rounded-bl-md'}`}>{m.text}</p>
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
        {['Send me a photo first', 'Any brand is fine', 'Door code is 4512'].map(q => (
          <button key={q} onClick={() => send(q)} className="shrink-0 text-[12px] px-3 py-1.5 rounded-full border border-line">{q}</button>
        ))}
      </div>
      <form onSubmit={e => { e.preventDefault(); send(text) }} className="mt-3 flex gap-2">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Message" aria-label="Message"
          className="flex-1 min-h-11 rounded-full bg-paper px-4 text-[16px] outline-none" />
        <button type="submit" className="w-11 h-11 rounded-full bg-run text-white grid place-items-center" aria-label="Send"><Send size={17} /></button>
      </form>
    </Sheet>
  )
}

/* ---------------- Activity & Account ---------------- */

function ActivityScreen({ onTrack, onRepeat }: { onTrack: () => void; onRepeat: (t: string) => void }) {
  const { orders, active } = useApp()
  return (
    <div className="h-full overflow-y-auto no-scrollbar px-5 pt-[max(20px,env(safe-area-inset-top))] pb-8">
      <h1 className="font-display text-[30px] font-bold tracking-tight">Activity</h1>
      {active && (
        <button onClick={onTrack} className="mt-4 w-full text-left bg-ink text-white rounded-[22px] p-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-run grid place-items-center"><Bike size={19} /></span>
          <span className="flex-1 min-w-0"><span className="block text-[12px] text-white/60">Live · {active.id}</span><span className="block font-medium truncate">{active.request}</span></span>
          <ArrowUpRight size={18} />
        </button>
      )}
      <h2 className="mt-6 text-[13px] text-mute font-medium">This session</h2>
      <div className="mt-2 space-y-2">
        {orders.filter(o => o !== active).length === 0 && <p className="text-[14px] text-mute bg-white rounded-2xl border border-line p-4">Missions you place appear here.</p>}
        {orders.filter(o => o !== active).map(o => (
          <div key={o.id} className="bg-white rounded-2xl border border-line p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{o.request}</p>
              <p className="text-[12px] text-mute">{o.id} · {storeById(o.items[0].option.storeId).name}</p>
            </div>
            <Pill tone={o.cancelled ? 'red' : 'ok'}>{o.cancelled ? 'Cancelled' : 'Delivered'}</Pill>
          </div>
        ))}
      </div>
      <h2 className="mt-6 text-[13px] text-mute font-medium">Earlier</h2>
      <div className="mt-2 space-y-2">
        {RECENT.map(r => (
          <div key={r.text} className="bg-white rounded-2xl border border-line p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{r.text}</p>
              <p className="text-[12px] text-mute">{r.store} · {r.when} · <span className="tnum">{cad(r.total)}</span></p>
            </div>
            <button onClick={() => onRepeat(r.text)} className="text-[13px] font-medium px-3 py-2 rounded-full bg-paper hover:bg-line">Again</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function AccountScreen() {
  const { lang, setLang, toast } = useApp()
  return (
    <div className="h-full overflow-y-auto no-scrollbar px-5 pt-[max(20px,env(safe-area-inset-top))] pb-8">
      <div className="flex items-center gap-3">
        <Avatar initials="AM" hue={210} size={56} />
        <div>
          <h1 className="font-display text-[24px] font-bold tracking-tight leading-tight">Alex Martin</h1>
          <p className="text-[13px] text-mute">Member since 2027 · 14 missions</p>
        </div>
      </div>
      <div className="mt-5 rounded-[22px] bg-run text-white p-5 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full border-[18px] border-white/15" />
        <p className="text-[13px] text-white/80">RUN Pass</p>
        <p className="font-display text-[22px] font-bold tracking-tight leading-tight mt-0.5">$0 fees on missions under 1.5 km</p>
        <p className="text-[13px] text-white/80 mt-1">$9.99 / month · prototype offer</p>
        <button onClick={() => toast('RUN Pass trial started', 'ok')} className="mt-4 bg-white text-ink rounded-full px-4 min-h-10 text-[14px] font-medium">Try 30 days free</button>
      </div>
      <div className="mt-5 bg-white rounded-[22px] border border-line divide-y divide-line">
        {[
          [HomeIcon, 'Addresses', 'Home · Work'],
          [Wallet, 'Payment', 'Visa •••• 4821'],
          [ShieldCheck, 'Safety & ID checks', 'Verified'],
          [MessageCircle, 'Help', '24/7 in-app'],
        ].map(([I, l, d]) => {
          const Icon = I as typeof HomeIcon
          return (
            <button key={l as string} className="w-full flex items-center gap-3 p-4 text-left">
              <Icon size={19} className="text-mute" />
              <span className="flex-1 text-[15px]">{l as string}</span>
              <span className="text-[13px] text-mute">{d as string}</span>
              <ChevronRight size={16} className="text-mute" />
            </button>
          )
        })}
        <div className="flex items-center gap-3 p-4">
          <Globe size={19} className="text-mute" />
          <span className="flex-1 text-[15px]">Language</span>
          <div className="flex p-0.5 bg-paper rounded-full">
            {(['en', 'fr'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)} className={`px-3 min-h-8 rounded-full text-[13px] font-medium ${lang === l ? 'bg-white shadow-sm' : 'text-mute'}`}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[12px] text-mute">French covers the key labels in this prototype; the strings live in one dictionary ready for full translation.</p>
      <button className="mt-6 w-full text-[14px] text-mute flex items-center justify-center gap-1"><X size={14} /> Sign out</button>
    </div>
  )
}
