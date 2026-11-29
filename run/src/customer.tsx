import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bell, Cable, Check, ChevronRight, Clock, Croissant, CreditCard, Flower2, Globe, Home as HomeIcon,
  MapPin, MessageCircle, Package, Phone, Pill as PillIcon, Receipt, RefreshCw, Search, ShieldCheck, ShoppingBasket, Sparkles, Star,
  Store as StoreIcon, Umbrella, User, Wallet, Zap, ListOrdered, X, Send, Bike, Shirt, Dumbbell, BookOpen, Wine, SprayCan, Coffee, Camera,
  Briefcase, CalendarClock, ScanSearch, IdCard, Rocket, Timer, ImageUp, Plus,
} from 'lucide-react'
import {
  analyze, BRAND_NAMES, cad, capitalize, CATEGORIES, COLOR_HEX, DESTS, EXAMPLES, kmBetween, pick, PRIORITY_FEE, quote, RECENT, RUNNER_START, SIZES, STAGES, STORES, storeById,
  type CategoryId, type Dest, type MatchedItem, type ParsedRequest, type Strategy,
} from './data'
import { useApp, stageDuration, type Order, type Substitution } from './store'
import { Avatar, Button, Logo, MapView, Pill, pointAlong, routeThrough, Sheet, Stars } from './ui'

type Screen = 'home' | 'match' | 'confirm' | 'track' | 'activity' | 'account'

const CAT_ICON: Record<CategoryId, typeof Cable> = {
  groceries: ShoppingBasket, bakery: Croissant, pharmacy: PillIcon, electronics: Cable, flowers: Flower2, convenience: Umbrella, parcel: Package, anything: Sparkles,
  fashion: Shirt, sports: Dumbbell, beauty: SprayCan, books: BookOpen, liquor: Wine, cafe: Coffee,
}
const CAT_TINT: Record<CategoryId, string> = {
  groceries: '#e7f3e4', bakery: '#f7ecdc', pharmacy: '#e6eef8', electronics: '#ecebf6', flowers: '#f8e6ea', convenience: '#f1efe6', parcel: '#efe8df', anything: '#fff0ea',
  fashion: '#e9eef3', sports: '#e8f1ee', beauty: '#f6e9f1', books: '#f2ede3', liquor: '#f3e6e6', cafe: '#efe6dc',
}

const clock = (ms: number) => new Date(ms).toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false })

export default function CustomerApp() {
  const { active, dest, setDest, toast, logUnmatched } = useApp()
  const [screen, setScreen] = useState<Screen>('home')
  const [request, setRequest] = useState('')
  const [items, setItems] = useState<MatchedItem[]>([])
  const [meta, setMeta] = useState<Omit<ParsedRequest, 'items'>>({ toWork: false })

  const start = (text: string) => {
    if (!text.trim()) return
    let target: Dest = dest
    let parsed = analyze(text, target.pos)
    // "…to my office" / "au bureau": switch the drop-off to Work automatically.
    if (parsed.toWork && dest.id !== 'work') {
      target = DESTS[1]
      setDest(target)
      parsed = analyze(text, target.pos)
      toast('Delivering to your office', 'info')
    }
    if (parsed.items[0]?.custom) logUnmatched(text.trim())
    setRequest(text.trim())
    setItems(parsed.items)
    setMeta({ budgetCap: parsed.budgetCap, deadline: parsed.deadline, toWork: parsed.toWork })
    setScreen('match')
  }

  const tab = screen === 'activity' || screen === 'account' ? screen : 'home'
  const showNav = screen === 'home' || screen === 'activity' || screen === 'account'

  return (
    <div className="relative h-full w-full min-w-0 flex flex-col bg-paper overflow-hidden">
      <div className="flex-1 min-h-0 relative">
        {screen === 'home' && <HomeScreen onSubmit={start} onTrack={() => setScreen('track')} />}
        {screen === 'match' && <MatchScreen request={request} items={items} setItems={setItems} meta={meta} onBack={() => setScreen('home')} onContinue={(sel) => { setSelection(sel); setScreen('confirm') }} />}
        {screen === 'confirm' && <ConfirmScreen request={request} items={items} meta={meta} onBack={() => setScreen('match')} onPlaced={() => setScreen('track')} />}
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
  const { active, t, now, dest, setDest } = useApp()
  const [text, setText] = useState('')
  const [addr, setAddr] = useState(false)
  const [photo, setPhoto] = useState<{ src: string; state: 'scan' | 'done' } | null>(null)
  const ref = useRef<HTMLTextAreaElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const typed = useTypewriter(EXAMPLES)

  // Snap a photo of what you need. Recognition is simulated in this prototype.
  const onPhoto = (f?: File) => {
    if (!f) return
    setPhoto({ src: URL.createObjectURL(f), state: 'scan' })
    setTimeout(() => {
      setPhoto(p => (p ? { ...p, state: 'done' } : p))
      setText('The item in my photo: white Oxford shirt, size M')
    }, 1600)
  }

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

      <button onClick={() => setAddr(true)} className="mx-5 mt-4 flex items-center gap-2.5 text-left group max-w-[calc(100%-40px)]" aria-label="Change delivery address">
        <span className="w-9 h-9 rounded-full bg-run-soft grid place-items-center text-run shrink-0">{dest.id === 'work' ? <Briefcase size={16} /> : <MapPin size={17} />}</span>
        <span className="min-w-0">
          <span className="block text-[12px] text-mute">{t('deliverTo')} · {dest.label} · {dest.area}</span>
          <span className="flex items-center gap-1 text-[15px] font-medium"><span className="truncate">{dest.address}</span> <ChevronRight size={15} className="text-mute shrink-0" /></span>
        </span>
      </button>

      <Sheet open={addr} onClose={() => setAddr(false)} title="Deliver to">
        <div className="space-y-2">
          {DESTS.map(d => (
            <button key={d.id} onClick={() => { setDest(d); setAddr(false) }}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left ${dest.id === d.id ? 'border-ink bg-paper/60' : 'border-line'}`}>
              <span className="w-10 h-10 rounded-xl bg-paper grid place-items-center">{d.id === 'work' ? <Briefcase size={18} /> : <HomeIcon size={18} />}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-medium">{d.label}</span>
                <span className="block text-[13px] text-mute truncate">{d.address} · {d.area}</span>
                <span className="block text-[12px] text-mute">{d.handoff}</span>
              </span>
              {dest.id === d.id && <Check size={18} />}
            </button>
          ))}
          <button className="w-full flex items-center gap-3 p-3.5 rounded-2xl border border-dashed border-line text-mute text-left"><Plus size={18} /> Add an address in the launch zone</button>
        </div>
        <p className="mt-3 text-[12px] text-mute">Tip: say “to my office” or “au bureau” in your request and RUN switches to Work for you.</p>
      </Sheet>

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
          {photo && (
            <div className="mx-2 mb-2 flex items-center gap-3 rounded-2xl bg-paper p-2 animate-rise">
              <span className="relative w-14 h-14 rounded-xl overflow-hidden bg-line shrink-0">
                <img src={photo.src} alt="Your photo" className="w-full h-full object-cover" />
                {photo.state === 'scan' && <span className="scanline" />}
              </span>
              <span className="flex-1 text-[13px]">
                {photo.state === 'scan' ? <span className="flex items-center gap-1.5"><ScanSearch size={14} className="text-run" /> Recognising the item…</span>
                  : <><span className="font-medium block">Found: white Oxford shirt</span><span className="text-mute text-[12px]">Edit the details if needed · simulated</span></>}
              </span>
              <button type="button" onClick={() => setPhoto(null)} className="w-8 h-8 grid place-items-center rounded-full hover:bg-line" aria-label="Remove photo"><X size={15} /></button>
            </div>
          )}
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={e => onPhoto(e.target.files?.[0])} />
          <div className="flex items-center justify-between gap-2 px-1 pb-1">
            <button type="button" onClick={() => file.current?.click()} className="w-11 h-11 shrink-0 rounded-[14px] bg-paper grid place-items-center hover:bg-line" aria-label="Find it from a photo"><Camera size={18} /></button>
            <span className="flex-1 min-w-0 flex items-center gap-1.5 text-[12px] text-mute">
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
          {CATEGORIES.filter(c => c.grid).map(c => {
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

      <section className="pt-8">
        <div className="px-5">
          <h2 className="font-display text-[19px] font-semibold tracking-tight">Any brand, any store</h2>
          <p className="text-[13px] text-mute mt-0.5">Name a brand. Your runner goes to the nearest shop that sells it.</p>
        </div>
        <div className="mt-3 px-5 flex gap-2 overflow-x-auto no-scrollbar">
          {BRAND_NAMES.map(b => (
            <button key={b} onClick={() => chooseCategory(`${b}: `)} className="shrink-0 min-h-10 px-4 rounded-full bg-ink text-white text-[14px] font-semibold tracking-tight hover:bg-black">{b}</button>
          ))}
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
          {[...STORES].sort((a, b) => kmBetween(a.pos, dest.pos) - kmBetween(b.pos, dest.pos)).slice(0, 7).map(s => {
            const I = CAT_ICON[s.category]
            return (
              <button key={s.id} onClick={() => chooseCategory(`Something from ${s.name}`)} className="snap-start shrink-0 w-[168px] bg-white rounded-[22px] border border-line p-3 text-left hover:border-ink/25 transition-colors">
                <span className="block h-[84px] rounded-[16px] relative overflow-hidden" style={{ background: CAT_TINT[s.category] }}>
                  <I size={44} strokeWidth={1.2} className="absolute right-3 bottom-2 opacity-70" />
                  <span className="absolute left-2 top-2 text-[11px] font-medium bg-white/85 rounded-full px-2 py-0.5 tnum">{kmBetween(s.pos, dest.pos)} km</span>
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

function MatchScreen({ request, items, setItems, meta, onBack, onContinue }: {
  request: string; items: MatchedItem[]; setItems: (f: (i: MatchedItem[]) => MatchedItem[]) => void; meta: Omit<ParsedRequest, 'items'>; onBack: () => void; onContinue: (s: typeof selection) => void
}) {
  const { dest } = useApp()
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
  const missingSize = items.filter(i => i.sizeKind && !i.attrs.size)
  const setSize = (id: string, size: string) => setItems(is => is.map(i => (i.id === id ? { ...i, attrs: { ...i.attrs, size } } : i)))

  // What RUN understood, shown as editable facts.
  const facts: { k: string; v: string; icon: typeof Cable; warn?: boolean }[] = []
  items.forEach(i => {
    if (i.brand) facts.push({ k: 'Brand', v: i.brand, icon: StoreIcon })
    if (i.attrs.color) facts.push({ k: 'Colour', v: capitalize(i.attrs.color), icon: Sparkles })
    if (i.sizeKind) facts.push({ k: 'Size', v: i.attrs.size ?? 'Needed', icon: Shirt, warn: !i.attrs.size })
    if (i.attrs.qty > 1) facts.push({ k: 'Qty', v: String(i.attrs.qty), icon: Plus })
    if (i.ageCheck) facts.push({ k: 'ID check', v: '18+', icon: IdCard })
  })
  if (meta.budgetCap) facts.push({ k: 'Max', v: cad(meta.budgetCap), icon: Wallet })
  if (meta.deadline) facts.push({ k: 'Before', v: meta.deadline, icon: Timer })
  facts.push({ k: 'To', v: dest.label, icon: dest.id === 'work' ? Briefcase : HomeIcon })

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
            <div className="mt-3 animate-fade">
              <p className="text-[12px] text-mute mb-1.5">RUN understood</p>
              <div className="flex flex-wrap gap-1.5">
                {facts.map((f, i) => (
                  <span key={i} className={`inline-flex items-center gap-1.5 text-[12.5px] pl-2 pr-2.5 py-1 rounded-full border ${f.warn ? 'border-run text-run-deep bg-run-soft' : 'border-line bg-paper'}`}>
                    <f.icon size={12} /> <span className="text-mute">{f.k}</span> <span className="font-medium">{f.v}</span>
                  </span>
                ))}
                {items.length > 1 && <Pill tone="run">{items.length} stops</Pill>}
              </div>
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
            {missingSize.map(i => (
              <div key={i.id} className="mt-4 rounded-[22px] border-2 border-run bg-white p-4">
                <p className="font-semibold text-[15px]">Which size for the {i.product.toLowerCase().replace(/^.*?(shirt|jeans|hoodie|jacket|dress|leggings|sneakers|t-shirt)/i, '$1')}?</p>
                <p className="text-[13px] text-mute">Your runner checks the label before paying.</p>
                <div className="mt-3 grid grid-cols-6 gap-1.5">
                  {SIZES[i.sizeKind!].map(sz => (
                    <button key={sz} onClick={() => setSize(i.id, sz)} className="min-h-11 rounded-xl border border-line text-[14px] font-medium hover:border-ink">{sz}</button>
                  ))}
                </div>
                <button onClick={() => setSize(i.id, 'Runner asks')} className="mt-2 text-[13px] text-mute underline underline-offset-2">Not sure: ask me with photos in store</button>
              </div>
            ))}

            <div className="mt-4 h-44 rounded-[22px] overflow-hidden border border-line">
              <MapView path={routeThrough([...pickedStores.map(s => s.pos), dest.pos])} stores={items.flatMap(i => i.options.map(o => storeById(o.storeId)))} highlight={pickedStores[0].id} extraPins={pickedStores.slice(1).map(s => s.pos)} />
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
                      <span className="w-14 h-14 rounded-2xl grid place-items-center shrink-0 overflow-hidden" style={{ background: CAT_TINT[item.category] }}>
                        {item.sizeKind && item.category === 'fashion' ? <ProductArt color={item.attrs.color} size={46} /> : <I size={24} strokeWidth={1.6} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] text-mute">{item.custom ? 'Custom request' : 'Suggested product'}</p>
                        <p className="font-semibold text-[16px] leading-tight">{item.product}</p>
                        <p className="text-[13px] text-mute mt-0.5">{[item.attrs.size && item.attrs.size !== 'Runner asks' ? `Size ${item.attrs.size}` : '', item.detail].filter(Boolean).join(' · ')}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[12px] text-mute">Est.</p>
                        <p className="font-display font-semibold text-[17px] tnum">{option.price ? cad(option.price) : 'Free'}</p>
                      </div>
                    </div>
                    {(item.anyStore || item.photoApproval) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.anyStore && <Pill tone="run"><ScanSearch size={11} /> Any shop that has it</Pill>}
                        {item.photoApproval && <Pill><Camera size={11} /> Photo before purchase</Pill>}
                      </div>
                    )}
                    <div className="mt-3 space-y-2">
                      {item.options.map(o => {
                        const st = storeById(o.storeId)
                        const sel = o.storeId === option.storeId
                        return (
                          <button key={o.storeId} onClick={() => { setStrategy('specific'); setChosen(c => ({ ...c, [item.id]: o.storeId })) }}
                            className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${sel ? 'border-ink bg-paper/60' : 'border-line hover:border-ink/30'}`}>
                            <span className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 ${sel ? 'border-ink' : 'border-line'}`}>{sel && <span className="w-2.5 h-2.5 rounded-full bg-ink" />}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-medium truncate">{st.name}</span>
                              {o.label && item.anyStore && <span className="block text-[12px] text-ink/70 truncate">{o.label}</span>}
                              <span className="block text-[12px] text-mute truncate">{st.address} · {o.km} km · {o.mins} min</span>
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

            {meta.budgetCap && q.subtotal + q.taxes > meta.budgetCap && (
              <p className="mt-4 rounded-2xl bg-amber-50 text-amber-800 text-[13px] p-3">This estimate is above your {cad(meta.budgetCap)} maximum. Try “Cheapest”, or your runner will ask before going over.</p>
            )}
            {meta.deadline && (
              <p className="mt-4 rounded-2xl bg-paper border border-line text-[13px] p-3 flex items-center gap-2"><Timer size={15} /> You need it before {meta.deadline}. We’ll prioritise it if the ETA gets close.</p>
            )}
            <PriceCard q={q} className="mt-4" />
          </div>
        )}
      </div>
      {done && (
        <div className="shrink-0 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-paper border-t border-line animate-fade">
          <Button variant="primary" className="w-full" disabled={missingSize.length > 0} onClick={() => onContinue({ strategy, chosen })}>
            {missingSize.length ? 'Pick a size to continue' : <>Continue · {cad(q.total)} <ArrowRight size={17} /></>}
          </Button>
        </div>
      )}
    </div>
  )
}

// Simple product render for clothing: tinted by the requested colour.
export function ProductArt({ color, size = 120 }: { color?: string; size?: number }) {
  const fill = COLOR_HEX[color ?? 'white'] ?? '#ffffff'
  const dark = ['black', 'navy', 'brown', 'green', 'red', 'blue'].includes(color ?? '')
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden>
      <path d="M42 18 30 22 12 36l10 18 10-6v52h56V48l10 6 10-18-18-14-12-4c-2 7-9 12-18 12s-16-5-18-12z" fill={fill} stroke={dark ? '#00000030' : '#0b0b0c26'} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M52 18l8 14 8-14" fill="none" stroke={dark ? '#ffffff40' : '#0b0b0c33'} strokeWidth="1.5" />
      <path d="M60 32v66" stroke={dark ? '#ffffff30' : '#0b0b0c22'} strokeWidth="1.2" />
      {[44, 58, 72, 86].map(y => <circle key={y} cx="63" cy={y} r="1.6" fill={dark ? '#ffffff60' : '#0b0b0c40'} />)}
    </svg>
  )
}

function PriceCard({ q, className = '' }: { q: ReturnType<typeof quote>; className?: string }) {
  const { now } = useApp()
  return (
    <div className={`bg-white rounded-[22px] border border-line p-4 ${className}`}>
      <Row l="Products (estimate)" r={cad(q.subtotal)} />
      {q.taxes > 0 && <Row l="Taxes GST + QST (est.)" r={cad(q.taxes)} />}
      <Row l={<span className="flex items-center gap-1">Delivery & service fee {q.stops > 1 && <Pill>{q.stops} stops</Pill>}</span>} r={cad(q.fee)} />
      {q.priorityFee > 0 && <Row l="Priority" r={cad(q.priorityFee)} />}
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

type Timing = 'now' | 'priority' | 'schedule'

function ConfirmScreen({ request, items, meta, onBack, onPlaced }: { request: string; items: MatchedItem[]; meta: Omit<ParsedRequest, 'items'>; onBack: () => void; onPlaced: () => void }) {
  const { place, toast, t, dest, now } = useApp()
  const [timing, setTiming] = useState<Timing>(meta.deadline ? 'priority' : 'now')
  const [slot, setSlot] = useState<string>('')
  const picked = useMemo(() => items.map(i => ({ item: i, option: pick(i, selection.strategy, selection.chosen[i.id]) })), [items])
  const q = quote(picked.map(p => ({ option: p.option, category: p.item.category })), { priority: timing === 'priority' })
  const goods = q.subtotal + q.taxes
  const minBudget = Math.max(10, Math.ceil(goods))
  const maxBudget = Math.max(minBudget + 20, Math.ceil(goods * 1.5 / 5) * 5)
  const suggested = meta.budgetCap ?? Math.ceil((goods * 1.15) / 5) * 5
  const [budget, setBudget] = useState(() => Math.min(maxBudget, Math.max(minBudget, suggested || 25)))
  const [sub, setSub] = useState<Substitution>('ask')
  const [photo, setPhoto] = useState(() => items.some(i => i.photoApproval))
  const [note, setNote] = useState('')
  const ageCheck = items.some(i => i.ageCheck)

  // Next five half-hour slots, today.
  const slots = useMemo(() => {
    const d = new Date(now + 45 * 60000)
    d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0)
    return Array.from({ length: 5 }, (_, i) => clock(d.getTime() + i * 30 * 60000))
  }, [now])

  const confirm = () => {
    if (timing === 'schedule' && !slot) { toast('Pick a delivery time', 'warn'); return }
    place({
      request,
      items: picked.map(p => ({ product: p.item.product, detail: p.item.detail, category: p.item.category, option: p.option, custom: p.item.custom, brand: p.item.brand, attrs: p.item.attrs })),
      quote: q, budget, substitution: sub, note, photoApproval: photo, ageCheck, priority: timing === 'priority',
      scheduledFor: timing === 'schedule' ? slot : undefined, deadline: meta.deadline,
    })
    toast(timing === 'schedule' ? `Scheduled for ${slot}` : timing === 'priority' ? 'Priority mission: dedicated runner' : 'Mission confirmed. Finding your runner.', 'ok')
    onPlaced()
  }

  return (
    <div className="h-full flex flex-col">
      <TopBar title="Confirm mission" onBack={onBack} />
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6 space-y-4">
        <div className="bg-white rounded-[22px] border border-line divide-y divide-line">
          {picked.map(({ item, option }) => {
            const st = storeById(option.storeId)
            const I = CAT_ICON[item.category]
            return (
              <div key={item.id} className="p-4 flex gap-3">
                <span className="w-12 h-12 rounded-2xl grid place-items-center shrink-0 overflow-hidden" style={{ background: CAT_TINT[item.category] }}>
                  {item.category === 'fashion' && item.sizeKind ? <ProductArt color={item.attrs.color} size={40} /> : <I size={22} strokeWidth={1.6} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[15px] leading-tight">{item.product}</p>
                  {item.attrs.size && <p className="text-[13px] mt-0.5">Size {item.attrs.size}</p>}
                  <p className="text-[13px] text-mute mt-0.5 flex items-center gap-1"><StoreIcon size={12} /> {st.name} · {st.area}</p>
                </div>
                <span className="text-[14px] tnum">{option.price ? cad(option.price) : 'Free'}</span>
              </div>
            )
          })}
          <div className="p-4 flex gap-3 items-center">
            <span className="w-12 h-12 rounded-2xl grid place-items-center bg-run-soft text-run shrink-0">{dest.id === 'work' ? <Briefcase size={20} /> : <MapPin size={20} />}</span>
            <div className="min-w-0">
              <p className="text-[12px] text-mute">Deliver to {dest.label}</p>
              <p className="font-medium text-[15px] truncate">{dest.address}</p>
              <p className="text-[12px] text-mute">{dest.area} · {dest.handoff}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4">
          <p className="font-semibold text-[15px]">When</p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Delivery timing">
            {([['now', 'Now', `~${quote(picked.map(p => ({ option: p.option, category: p.item.category }))).mins} min`, Zap], ['priority', 'Priority', `+${cad(PRIORITY_FEE)}`, Rocket], ['schedule', 'Later', 'Pick a time', CalendarClock]] as const).map(([id, l, d, I]) => (
              <button key={id} role="radio" aria-checked={timing === id} onClick={() => setTiming(id)}
                className={`p-3 rounded-2xl border text-left transition-colors ${timing === id ? 'border-ink bg-paper/60' : 'border-line hover:border-ink/30'}`}>
                <I size={17} className={timing === id ? 'text-run' : 'text-mute'} />
                <span className="block mt-1.5 text-[14px] font-medium">{l}</span>
                <span className="block text-[12px] text-mute tnum">{d}</span>
              </button>
            ))}
          </div>
          {timing === 'priority' && <p className="mt-3 text-[13px] text-mute">A dedicated runner, no batching: about {q.mins} min{meta.deadline ? `, well before ${meta.deadline}` : ''}.</p>}
          {timing === 'schedule' && (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
              {slots.map(sl => (
                <button key={sl} onClick={() => setSlot(sl)} className={`shrink-0 min-h-10 px-4 rounded-full border text-[14px] tnum ${slot === sl ? 'bg-ink text-white border-ink' : 'border-line'}`}>{sl}</button>
              ))}
            </div>
          )}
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
          <p className="mt-2 text-[13px] text-mute">{meta.budgetCap ? `Set from your request (“max ${cad(meta.budgetCap)}”). ` : ''}Your runner never spends more than this without asking. You pay the receipt amount plus the fee, nothing else.</p>
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4">
          <button role="switch" aria-checked={photo} onClick={() => setPhoto(p => !p)} className="w-full flex items-center gap-3 text-left">
            <span className="w-10 h-10 rounded-xl bg-paper grid place-items-center"><Camera size={18} /></span>
            <span className="flex-1"><span className="block font-semibold text-[15px]">Photo approval</span><span className="block text-[12px] text-mute">See it in store and approve before your runner pays</span></span>
            <span className={`w-12 h-7 rounded-full p-0.5 transition-colors ${photo ? 'bg-run' : 'bg-line'}`}><span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${photo ? 'translate-x-5' : ''}`} /></span>
          </button>
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4">
          <p className="font-semibold text-[15px]">If it’s unavailable</p>
          <div className="mt-3 space-y-2" role="radiogroup" aria-label="Substitution preference">
            {([
              ['ask', 'Message me first', 'Runner sends photos of alternatives'],
              ['best', 'Best match', 'Same item at another shop, or closest equivalent within budget'],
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

        {ageCheck && (
          <div className="rounded-[22px] bg-ink text-white p-4 flex gap-3">
            <IdCard size={20} className="text-run shrink-0 mt-0.5" />
            <p className="text-[13px] text-white/80"><span className="text-white font-medium block">ID check at the door</span>Alcohol is handed only to an adult (18+) with valid ID, as Québec law requires. Otherwise it goes back to the store.</p>
          </div>
        )}

        <div className="bg-white rounded-[22px] border border-line p-4">
          <label htmlFor="note" className="font-semibold text-[15px]">Note for your runner</label>
          <textarea id="note" value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Fit, brand, colour, door code…"
            className="mt-2 w-full resize-none rounded-xl bg-paper px-3 py-2.5 text-[16px] outline-none focus:ring-2 focus:ring-ink/10" />
        </div>

        <div className="bg-white rounded-[22px] border border-line p-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-paper grid place-items-center"><CreditCard size={18} /></span>
          <div className="flex-1">
            <p className="text-[14px] font-medium">Visa •••• 4821</p>
            <p className="text-[12px] text-mute">Hold of {cad(budget + q.fee + q.priorityFee)} · released after delivery</p>
          </div>
          <ShieldCheck size={18} className="text-ok" />
        </div>
      </div>
      <div className="shrink-0 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] bg-paper border-t border-line">
        <Button variant="accent" className="w-full" onClick={confirm}>
          <Zap size={17} className="fill-current" /> {timing === 'schedule' ? `Schedule${slot ? ` for ${slot}` : ''}` : t('confirm')} · {cad(q.total)}
        </Button>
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
  const home = order.dest.pos
  const path = routeThrough([RUNNER_START, ...stores, home])
  const leg1 = routeThrough([RUNNER_START, ...stores])
  const leg2 = routeThrough([stores[stores.length - 1], home])
  const dur = order.controlled ? 9000 : stageDuration(order.stage)
  const t = Math.min(1, (now - order.stageAt) / dur)
  const s = order.stage
  const pos = s <= 0 ? RUNNER_START : s === 1 ? pointAlong(leg1, t) : s <= 3 ? stores[stores.length - 1] : s === 4 ? pointAlong(leg2, t) : home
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
  const waiting = s === 2 && order.photoApproval && order.approval === 'pending'
  const retrying = s === 2 && order.photoApproval && order.approval === 'retry'
  const approve = () => { update(order.id, { approval: 'approved', stageAt: Date.now() - 4000 }); toast('Approved. Paying now.', 'ok') }
  const anotherOne = () => { update(order.id, { approval: 'retry', stageAt: Date.now() }); toast(`${order.runner.name.split(' ')[0]} is looking for another one`) }
  const first = order.items[0]

  const skip = () => {
    if (s < 0 && order.scheduledFor) { update(order.id, { scheduledFor: undefined, stageAt: Date.now() }); return }
    if (s === 2 && order.photoApproval && order.approval !== 'approved') { approve(); return }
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
        {s < 0 && order.scheduledFor && (
          <div className="absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-[2px] animate-fade">
            <div className="text-center">
              <span className="mx-auto w-16 h-16 rounded-full bg-ink text-white grid place-items-center"><CalendarClock size={24} /></span>
              <p className="mt-4 font-display font-semibold text-[17px]">Scheduled for {order.scheduledFor}</p>
              <p className="text-[13px] text-mute">A runner is assigned 25 min before</p>
              <button onClick={skip} className="mt-3 text-[13px] font-medium px-3 py-1.5 rounded-full bg-white border border-line">Start now (demo)</button>
            </div>
          </div>
        )}
        {s < 0 && !order.scheduledFor && (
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
              <h2 key={s + (order.approval ?? '')} className="font-display text-[26px] font-bold tracking-tight leading-tight animate-rise">{s < 0 ? (order.scheduledFor ? 'Scheduled' : 'Matching…') : waiting ? 'Your approval' : STAGES[s].label}</h2>
              <p className="text-[14px] text-mute">{s < 0 ? (order.scheduledFor ? `Delivery at ${order.scheduledFor}` : 'Usually under a minute') : waiting ? 'Found it: check the photo below' : retrying ? 'Looking for another option' : s === 2 ? `Looking for ${first.product.split('·')[0].trim()}${first.attrs.size && first.attrs.size !== 'Runner asks' ? `, size ${first.attrs.size}` : ''}` : s === 4 && order.ageCheck ? 'ID check at the door (18+)' : STAGES[s].sub}</p>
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

          {waiting && (
            <div className="mt-4 rounded-[22px] border-2 border-run p-3 animate-rise">
              <div className="flex gap-3">
                <div className="relative w-28 h-32 rounded-2xl bg-[#e9e5dd] grid place-items-center shrink-0 overflow-hidden">
                  {first.category === 'fashion' ? <ProductArt color={first.attrs.color} size={96} /> : (() => { const I = CAT_ICON[first.category]; return <I size={44} strokeWidth={1.2} /> })()}
                  <span className="absolute bottom-1.5 left-1.5 text-[10px] bg-black/60 text-white rounded-full px-1.5 py-0.5">photo · in store</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-mute">{order.runner.name.split(' ')[0]} found</p>
                  <p className="font-semibold text-[15px] leading-tight">{first.product}</p>
                  {first.attrs.size && <p className="text-[13px] mt-0.5">Size {first.attrs.size === 'Runner asks' ? 'M (label checked)' : `${first.attrs.size} · label checked`}</p>}
                  <p className="text-[13px] text-mute mt-0.5">{storeById(first.option.storeId).name}</p>
                  <p className="font-display font-semibold text-[18px] tnum mt-1">{first.option.price ? cad(first.option.price) : 'Free'}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-2">
                <Button variant="soft" className="!min-h-11" onClick={anotherOne}>Find another</Button>
                <Button variant="accent" className="!min-h-11" onClick={approve}><Check size={16} strokeWidth={3} /> Approve</Button>
              </div>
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
            {order.items.map(i => <Row key={i.product} l={`${i.product}${i.attrs.size ? ` · ${i.attrs.size}` : ''}`} r={i.option.price ? cad(i.option.price) : 'Free'} />)}
            <Row l="Deliver to" r={order.dest.label} />
            {order.priority && <Row l="Priority" r={cad(order.quote.priorityFee)} />}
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
