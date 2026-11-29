import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, Camera, Check, CheckCircle2, Clock, CreditCard, MapPin, Navigation, Package, Power, Receipt, Store as StoreIcon, Upload, Wallet, X } from 'lucide-react'
import { cad, OFFERS, RUNNER_START, RUNNERS, storeById, type OfferedMission, type Point } from './data'
import { useApp } from './store'
import { Avatar, Button, MapView, Pill, pointAlong, routeThrough, Sheet } from './ui'

type Step = 'toStore' | 'shopping' | 'receipt' | 'delivering' | 'handoff' | 'done'
const STEP_ORDER: Step[] = ['toStore', 'shopping', 'receipt', 'delivering', 'handoff', 'done']
const STEP_LABEL: Record<Step, string> = { toStore: 'To store', shopping: 'Shop', receipt: 'Receipt', delivering: 'Deliver', handoff: 'Hand over', done: 'Done' }

interface ActiveMission extends OfferedMission { live: boolean; substitution?: string; tipped?: number; photo?: boolean; ageCheck?: boolean; handoff?: string }

const me = RUNNERS[0]

export default function RunnerApp() {
  const { active: liveOrder, setStage, update, toast, bumpDelivered, now } = useApp()
  const [online, setOnline] = useState(false)
  const [declined, setDeclined] = useState<string[]>([])
  const [done, setDone] = useState<string[]>([])
  const [mission, setMission] = useState<ActiveMission | null>(null)
  const [step, setStep] = useState<Step>('toStore')
  const [stepAt, setStepAt] = useState(Date.now())
  const [earnings, setEarnings] = useState(64.2)
  const [count, setCount] = useState(5)
  const [problem, setProblem] = useState(false)

  const liveOffer: ActiveMission | null = useMemo(() => {
    if (!liveOrder || liveOrder.controlled || liveOrder.cancelled || liveOrder.stage >= 2) return null
    const it = liveOrder.items[0]
    const d = liveOrder.dest
    return {
      id: liveOrder.id, live: true, title: liveOrder.items.map(i => i.product + (i.attrs.size && i.attrs.size !== 'Runner asks' ? ` · size ${i.attrs.size}` : '')).join(' + '), storeId: it.option.storeId,
      photo: liveOrder.photoApproval, ageCheck: liveOrder.ageCheck, handoff: d.handoff,
      dropAddress: d.address, dropArea: d.area, drop: d.pos, budget: liveOrder.budget, pay: liveOrder.quote.runnerPay,
      km: it.option.km + 0.6, mins: liveOrder.quote.mins, customer: 'Alex M.',
      substitution: { ask: 'Message customer first', best: 'Best match within budget', none: 'No substitutes' }[liveOrder.substitution],
      instructions: [
        ...liveOrder.items.map(i => `${i.product}${i.attrs.size ? `, size ${i.attrs.size === 'Runner asks' ? '(send photos, customer decides)' : i.attrs.size}` : ''} · ${i.custom ? 'locate a shop that has it' : storeById(i.option.storeId).name}`),
        ...(liveOrder.photoApproval ? ['Send a photo to the customer before paying'] : []),
        ...(liveOrder.priority ? ['Priority: no batching, go straight there'] : []),
        ...(liveOrder.note ? [`Customer note: “${liveOrder.note}”`] : []),
        `Stay under ${cad(liveOrder.budget)} including tax`,
      ],
    }
  }, [liveOrder])

  const offers: ActiveMission[] = [
    ...(liveOffer ? [liveOffer] : []),
    ...OFFERS.filter(o => !declined.includes(o.id) && !done.includes(o.id)).map(o => ({ ...o, live: false, photo: o.storeId === 'uniqlo', handoff: o.dropArea === 'Downtown' ? 'Reception desk' : undefined })),
  ]

  const go = (s: Step) => {
    setStep(s)
    setStepAt(Date.now())
    if (mission?.live) {
      const stage = { toStore: 1, shopping: 2, receipt: 2, delivering: 4, handoff: 4, done: 5 }[s]
      if (s !== 'receipt' && s !== 'handoff') setStage(mission.id, stage)
    }
  }

  const accept = (m: ActiveMission) => {
    setMission(m)
    setStep('toStore')
    setStepAt(Date.now())
    if (m.live) {
      setStage(m.id, 1, { controlled: true })
      toast(`Accepted ${m.id}. The customer sees you live.`, 'ok')
    } else toast(`Mission ${m.id} accepted`, 'ok')
  }

  const finish = () => {
    if (!mission) return
    setEarnings(e => e + mission.pay)
    setCount(c => c + 1)
    if (mission.live && liveOrder) bumpDelivered(liveOrder.quote.fee)
    else setDone(d => [...d, mission.id])
    go('done')
  }

  const store = mission ? storeById(mission.storeId) : null
  const path = mission && store ? routeThrough([RUNNER_START, store.pos, mission.drop]) : undefined
  const t = Math.min(1, (now - stepAt) / 8000)
  const pos: Point | undefined = mission && store
    ? step === 'toStore' ? pointAlong(routeThrough([RUNNER_START, store.pos]), t)
      : step === 'shopping' || step === 'receipt' ? store.pos
        : step === 'delivering' ? pointAlong(routeThrough([store.pos, mission.drop]), t) : mission.drop
    : undefined

  return (
    <div className="h-full flex flex-col bg-[#111113] text-white overflow-hidden">
      <header className="shrink-0 px-5 pt-[max(18px,env(safe-area-inset-top))] pb-4 flex items-center gap-3">
        <Avatar initials={me.initials} hue={me.hue} size={42} />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] text-white/50">RUN Runner · {me.vehicle}</p>
          <p className="font-display font-semibold text-[17px] tracking-tight">{me.name}</p>
        </div>
        <button onClick={() => { if (mission && step !== 'done') { toast('Finish your mission before going offline', 'warn'); return } setOnline(o => !o); setMission(null) }}
          role="switch" aria-checked={online} aria-label="Online status"
          className={`relative h-11 pl-3 pr-12 rounded-full text-[14px] font-medium transition-colors ${online ? 'bg-ok text-white' : 'bg-white/10 text-white/70'}`}>
          {online ? 'Online' : 'Offline'}
          <span className={`absolute top-1 w-9 h-9 rounded-full bg-white grid place-items-center transition-all ${online ? 'right-1 text-ok' : 'right-1 text-white/40 !bg-white/20'}`}><Power size={16} /></span>
        </button>
      </header>

      <div className="shrink-0 px-5 grid grid-cols-3 gap-2">
        <Stat label="Today" value={cad(earnings)} />
        <Stat label="Missions" value={String(count)} />
        <Stat label="Rating" value={String(me.rating)} />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar mt-4">
        {!online && (
          <div className="px-5 pb-8 animate-fade">
            <div className="rounded-[24px] bg-white/5 border border-white/10 p-6 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-white/10 grid place-items-center"><Power size={26} className="text-white/60" /></div>
              <p className="mt-4 font-display text-[22px] font-semibold tracking-tight">You’re offline</p>
              <p className="text-[14px] text-white/55 mt-1">Go online to receive missions in Griffintown and Downtown.</p>
              <Button variant="accent" className="mt-5 w-full" onClick={() => setOnline(true)}>Go online</Button>
            </div>
            <div className="mt-4 rounded-[24px] bg-white/5 border border-white/10 p-5">
              <p className="text-[13px] text-white/55">This week</p>
              <p className="font-display text-[28px] font-semibold tnum">{cad(412.65 + earnings - 64.2)}</p>
              <div className="mt-4 flex items-end gap-2 h-24">
                {[52, 74, 61, 88, 97, 40, Math.round(earnings)].map((v, i) => (
                  <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5">
                    <div className={`w-full rounded-md ${i === 6 ? 'bg-run' : 'bg-white/20'}`} style={{ height: `${Math.min(100, v)}%` }} />
                    <span className="text-[11px] text-white/45">{'MTWTFSS'[i]}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-white/45">Weekly payout every Monday · instant cash-out available</p>
            </div>
          </div>
        )}

        {online && !mission && (
          <div className="px-5 pb-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[19px] font-semibold tracking-tight">Available missions</h2>
              <span className="flex items-center gap-1.5 text-[12px] text-white/55"><span className="w-2 h-2 rounded-full bg-ok animate-pulse" /> Griffintown · high demand</span>
            </div>
            {offers.length === 0 && (
              <div className="mt-6 text-center py-10">
                <div className="relative w-16 h-16 mx-auto"><span className="absolute inset-0 rounded-full bg-run/40 pulse-ring" /><span className="absolute inset-3 rounded-full bg-run" /></div>
                <p className="mt-4 text-white/70">Looking for missions near you…</p>
                <button onClick={() => setDeclined([])} className="mt-3 text-[13px] text-run">Refresh offers</button>
              </div>
            )}
            <div className="mt-3 space-y-3">
              {offers.map(o => <OfferCard key={o.id} o={o} onAccept={() => accept(o)} onDecline={() => { setDeclined(d => [...d, o.id]); toast('Mission declined') }} />)}
            </div>
            {!liveOffer && <p className="mt-4 text-[12px] text-white/40 text-center">Place a request in the Customer app and it appears here as a live mission.</p>}
          </div>
        )}

        {online && mission && store && (
          <div className="pb-8 animate-fade">
            <div className="mx-5 h-44 rounded-[22px] overflow-hidden relative">
              <MapView path={path} runner={pos} stores={[store]} highlight={store.id} extraPins={mission.live ? [] : [mission.drop]} />
              <span className="absolute left-3 top-3 bg-ink/90 text-white text-[12px] font-medium px-2.5 py-1 rounded-full">{mission.id}{mission.live ? ' · live customer' : ''}</span>
            </div>

            <div className="mx-5 mt-4 grid grid-cols-6 gap-1">
              {STEP_ORDER.map((s, i) => (
                <div key={s} className="text-center">
                  <span className={`block h-1.5 rounded-full ${i <= STEP_ORDER.indexOf(step) ? 'bg-run' : 'bg-white/15'}`} />
                  <span className={`block mt-1.5 text-[10.5px] ${s === step ? 'text-white' : 'text-white/40'}`}>{STEP_LABEL[s]}</span>
                </div>
              ))}
            </div>

            <div className="mx-5 mt-4 rounded-[24px] bg-white text-ink p-5">
              {step === 'toStore' && (
                <StepBody title="Head to the store" icon={<StoreIcon size={18} />}>
                  <Place label="Pickup" name={store.name} address={`${store.address} · ${store.area}`} extra={store.hours} />
                  <Place label="Deliver to" name={mission.customer} address={`${mission.dropAddress} · ${mission.dropArea}`} />
                  <div className="mt-3 flex gap-2">
                    <Pill>{mission.km} km total</Pill><Pill>~{mission.mins} min</Pill><Pill tone="run">{cad(mission.pay)} earnings</Pill>
                  </div>
                  <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
                    <Button variant="soft" onClick={() => toast('Opening navigation…')}><Navigation size={17} /></Button>
                    <Button onClick={() => go('shopping')}>I’m at the store <ArrowRight size={17} /></Button>
                  </div>
                </StepBody>
              )}
              {step === 'shopping' && <Shopping mission={mission} onNext={() => go('receipt')}
                approval={mission.live ? liveOrder?.approval : undefined}
                onSendPhoto={() => { if (mission.live && liveOrder) update(liveOrder.id, { approval: 'pending' }); toast('Photo sent to the customer') }} />}
              {step === 'receipt' && <ReceiptStep budget={mission.budget} storeName={store.name} onConfirm={(amount) => {
                toast('Receipt verified. Customer notified.', 'ok')
                setStep('delivering')
                setStepAt(Date.now())
                if (mission.live) {
                  // Let the customer see "Item purchased" for a beat before the runner sets off.
                  setStage(mission.id, 3, { actualGoods: amount })
                  const id = mission.id
                  setTimeout(() => setStage(id, 4, undefined, 3), 3000)
                }
              }} />}
              {step === 'delivering' && (
                <StepBody title="Deliver to customer" icon={<Package size={18} />}>
                  <Place label="Drop-off" name={mission.customer} address={`${mission.dropAddress} · ${mission.dropArea}`} extra={mission.handoff ?? 'Hand to the customer'} />
                  <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
                    <Button variant="soft" onClick={() => toast('Opening navigation…')}><Navigation size={17} /></Button>
                    <Button onClick={() => go('handoff')}>I’ve arrived <ArrowRight size={17} /></Button>
                  </div>
                </StepBody>
              )}
              {step === 'handoff' && <Handoff onConfirm={finish} ageCheck={!!mission.ageCheck} />}
              {step === 'done' && (
                <div className="text-center py-2 animate-rise">
                  <div className="mx-auto w-16 h-16 rounded-full bg-ok text-white grid place-items-center"><Check size={30} strokeWidth={3} /></div>
                  <p className="mt-3 font-display text-[24px] font-bold tracking-tight">+{cad(mission.pay)}</p>
                  <p className="text-[14px] text-mute">Mission {mission.id} complete · paid to your RUN wallet</p>
                  <Button className="w-full mt-5" onClick={() => setMission(null)}>Back to missions</Button>
                </div>
              )}
            </div>

            {step !== 'done' && (
              <button onClick={() => setProblem(true)} className="mx-5 mt-3 w-[calc(100%-40px)] min-h-11 rounded-2xl border border-white/15 text-[14px] text-white/75 flex items-center justify-center gap-2 hover:bg-white/5">
                <AlertTriangle size={16} /> Report a problem
              </button>
            )}
          </div>
        )}
      </div>

      <Sheet open={problem} onClose={() => setProblem(false)} title="Report a problem">
        <div className="space-y-2 text-ink">
          {[
            ['Item unavailable', 'We’ll message the customer with your photos'],
            ['Price over budget', 'Ask the customer to approve the difference'],
            ['Store closed or line too long', 'Ops can reroute to another shop'],
            ['Can’t reach the customer', 'We’ll call them and hold for 5 min'],
            ['Safety concern', 'Connects you to RUN support now'],
          ].map(([l, d]) => (
            <button key={l} onClick={() => {
              setProblem(false)
              toast(`Reported: ${l}. Support is on it.`, 'warn')
              if (mission?.live && liveOrder) update(liveOrder.id, { note: `Runner reported: ${l}` })
            }} className="w-full text-left p-3.5 rounded-2xl border border-line hover:border-ink/30">
              <span className="block text-[15px] font-medium">{l}</span>
              <span className="block text-[12px] text-mute">{d}</span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 px-3 py-2.5">
      <p className="text-[11px] text-white/50">{label}</p>
      <p className="font-display font-semibold text-[16px] tnum">{value}</p>
    </div>
  )
}

function OfferCard({ o, onAccept, onDecline }: { o: ActiveMission; onAccept: () => void; onDecline: () => void }) {
  const s = storeById(o.storeId)
  return (
    <div className={`rounded-[24px] p-4 animate-rise ${o.live ? 'bg-white text-ink ring-2 ring-run' : 'bg-white/[.06] border border-white/10'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex gap-1.5 mb-1">
            {o.live && <Pill tone="run">Live from customer app</Pill>}
            <span className={`text-[12px] ${o.live ? 'text-mute' : 'text-white/50'}`}>{o.id}</span>
          </div>
          <p className="font-semibold text-[16px] leading-snug">{o.title}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-display text-[24px] font-bold tnum leading-none">{cad(o.pay)}</p>
          <p className={`text-[11px] mt-1 ${o.live ? 'text-mute' : 'text-white/50'}`}>est. earnings</p>
        </div>
      </div>
      <div className={`mt-3 space-y-1.5 text-[13px] ${o.live ? 'text-mute' : 'text-white/65'}`}>
        <p className="flex items-center gap-2"><StoreIcon size={14} className="shrink-0" /> <span className="truncate">{s.name} · {s.address}</span></p>
        <p className="flex items-center gap-2"><MapPin size={14} className="shrink-0" /> <span className="truncate">{o.dropAddress} · {o.dropArea}</span></p>
        <p className="flex items-center gap-2"><Wallet size={14} className="shrink-0" /> Budget {cad(o.budget)} on RUN card · {o.km} km · ~{o.mins} min</p>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
        <button onClick={onDecline} className={`min-h-12 rounded-2xl text-[15px] font-medium ${o.live ? 'bg-paper' : 'bg-white/10 hover:bg-white/15'}`}>Decline</button>
        <button onClick={onAccept} className="min-h-12 rounded-2xl text-[15px] font-medium bg-run text-white hover:bg-run-deep">Accept</button>
      </div>
    </div>
  )
}

function StepBody({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="animate-rise">
      <div className="flex items-center gap-2"><span className="w-8 h-8 rounded-xl bg-run-soft text-run grid place-items-center">{icon}</span><h3 className="font-display text-[19px] font-semibold tracking-tight">{title}</h3></div>
      <div className="mt-3">{children}</div>
    </div>
  )
}

function Place({ label, name, address, extra }: { label: string; name: string; address: string; extra?: string }) {
  return (
    <div className="py-2.5 border-b border-line last:border-0">
      <p className="text-[12px] text-mute">{label}</p>
      <p className="font-medium text-[15px]">{name}</p>
      <p className="text-[13px] text-mute">{address}</p>
      {extra && <p className="text-[12px] text-mute mt-0.5 flex items-center gap-1"><Clock size={11} /> {extra}</p>}
    </div>
  )
}

function Shopping({ mission, onNext, approval, onSendPhoto }: { mission: ActiveMission; onNext: () => void; approval?: string; onSendPhoto: () => void }) {
  const [checked, setChecked] = useState<number[]>([])
  const [sent, setSent] = useState(false)
  const [localOk, setLocalOk] = useState(false)
  const allChecked = checked.length === mission.instructions.length
  // Live orders wait for the real customer tap; sample missions approve themselves after a moment.
  const approved = !mission.photo || (mission.live ? approval === 'approved' : localOk)
  const all = allChecked && approved
  const send = () => {
    setSent(true)
    onSendPhoto()
    if (!mission.live) setTimeout(() => setLocalOk(true), 2200)
  }
  return (
    <StepBody title="Shopping list" icon={<CheckCircle2 size={18} />}>
      <ul className="space-y-2">
        {mission.instructions.map((ins, i) => {
          const on = checked.includes(i)
          return (
            <li key={i}>
              <button onClick={() => setChecked(c => (on ? c.filter(x => x !== i) : [...c, i]))} className={`w-full flex items-start gap-3 p-3 rounded-2xl border text-left transition-colors ${on ? 'border-ink bg-paper' : 'border-line'}`}>
                <span className={`mt-0.5 w-5 h-5 rounded-md border-2 grid place-items-center shrink-0 ${on ? 'bg-ink border-ink text-white' : 'border-line'}`}>{on && <Check size={12} strokeWidth={3} />}</span>
                <span className={`text-[14px] ${on ? 'line-through text-mute' : ''}`}>{ins}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-3 rounded-2xl bg-ink text-white p-4 flex items-center gap-3">
        <CreditCard size={20} className="text-run" />
        <div className="flex-1">
          <p className="text-[12px] text-white/60">RUN card · tap to pay in store</p>
          <p className="font-display font-semibold text-[18px] tnum">{cad(mission.budget)} limit</p>
        </div>
        <span className="text-[11px] text-white/50">•••• 0917</span>
      </div>
      {mission.substitution && <p className="mt-2 text-[12px] text-mute">If unavailable: {mission.substitution}</p>}
      {mission.photo && (
        <div className={`mt-3 rounded-2xl p-3 flex items-center gap-3 ${approved ? 'bg-emerald-50' : 'bg-paper'}`}>
          <Camera size={18} className={approved ? 'text-emerald-700' : 'text-mute'} />
          <p className="flex-1 text-[13px]">
            {approved ? <span className="text-emerald-800 font-medium">Customer approved the item</span>
              : sent ? <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-run animate-pulse" /> Waiting for the customer…{mission.live ? ' (approve it in the Customer app)' : ''}</span>
                : 'Customer wants to see it before you pay'}
          </p>
          {!sent && !approved && <button onClick={send} className="min-h-10 px-3 rounded-xl bg-ink text-white text-[13px] font-medium">Send photo</button>}
        </div>
      )}
      <Button className="w-full mt-4" disabled={!all} onClick={onNext}>{all ? 'Paid · upload receipt' : !allChecked ? `Check off ${mission.instructions.length - checked.length} more` : 'Waiting for approval'}</Button>
    </StepBody>
  )
}

function ReceiptStep({ budget, storeName, onConfirm }: { budget: number; storeName: string; onConfirm: (amount: number) => void }) {
  const [img, setImg] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [amount, setAmount] = useState<number | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (img?.startsWith('blob:')) URL.revokeObjectURL(img) }, [img])

  const scan = (src: string) => {
    setImg(src)
    setScanning(true)
    setAmount(null)
    setTimeout(() => {
      setScanning(false)
      setAmount(Math.round(budget * (0.78 + Math.random() * 0.12) * 100) / 100)
    }, 1700)
  }

  return (
    <StepBody title="Upload the receipt" icon={<Receipt size={18} />}>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) scan(URL.createObjectURL(f)) }} />
      {!img ? (
        <div className="space-y-2">
          <button onClick={() => input.current?.click()} className="w-full rounded-2xl border-2 border-dashed border-line p-6 text-center hover:border-ink/30">
            <Camera size={26} className="mx-auto text-mute" />
            <p className="mt-2 font-medium text-[15px]">Take or choose a photo</p>
            <p className="text-[12px] text-mute">We read the total and store automatically</p>
          </button>
          <Button variant="soft" className="w-full" onClick={() => scan('sample')}><Upload size={16} /> Use sample receipt</Button>
        </div>
      ) : (
        <div>
          <div className="relative h-48 rounded-2xl overflow-hidden bg-paper grid place-items-center">
            {img === 'sample' ? (
              <div className="w-40 bg-white shadow-md rounded-sm px-3 py-3 font-mono text-[9px] leading-[1.5] text-ink/80">
                <p className="text-center font-bold">{storeName.toUpperCase()}</p>
                <p className="text-center">Montréal QC</p>
                <p className="mt-1">ITEM ........... {amount ? cad(amount / 1.14975) : '—'}</p>
                <p>TPS 5% ......... {amount ? cad((amount / 1.14975) * 0.05) : '—'}</p>
                <p>TVQ 9.975% ..... {amount ? cad(amount - amount / 1.14975 - (amount / 1.14975) * 0.05) : '—'}</p>
                <p className="font-bold mt-1">TOTAL .......... {amount ? cad(amount) : '—'}</p>
                <p className="mt-1 text-center">VISA ****0917 APPROVED</p>
              </div>
            ) : <img src={img} alt="Uploaded receipt" className="h-full w-full object-contain" />}
            {scanning && <span className="scanline" />}
          </div>
          {scanning && <p className="mt-3 text-[14px] text-mute flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-run animate-pulse" /> Reading receipt…</p>}
          {amount !== null && (
            <div className="mt-3 animate-rise">
              <div className="flex items-center justify-between rounded-2xl bg-emerald-50 p-3">
                <span className="text-[13px] text-emerald-800">Total detected · within budget</span>
                <span className="font-display font-semibold tnum text-emerald-800">{cad(amount)}</span>
              </div>
              <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
                <Button variant="soft" onClick={() => { setImg(null); setAmount(null) }}><X size={16} /></Button>
                <Button onClick={() => onConfirm(amount)}>Confirm receipt <ArrowRight size={17} /></Button>
              </div>
            </div>
          )}
        </div>
      )}
    </StepBody>
  )
}

function Handoff({ onConfirm, ageCheck }: { onConfirm: () => void; ageCheck: boolean }) {
  const [pin, setPin] = useState('')
  const [idOk, setIdOk] = useState(false)
  const ok = pin === '4821' && (!ageCheck || idOk)
  return (
    <StepBody title="Confirm delivery" icon={<CheckCircle2 size={18} />}>
      <label htmlFor="pin" className="text-[14px] text-mute">Ask the customer for their 4-digit code</label>
      <input id="pin" inputMode="numeric" maxLength={4} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
        className="mt-2 w-full text-center font-display text-[32px] tracking-[0.5em] tnum rounded-2xl bg-paper min-h-16 outline-none focus:ring-2 focus:ring-ink/10" placeholder="••••" />
      <p className="mt-2 text-[12px] text-mute">Prototype code: 4821</p>
      {ageCheck && (
        <button role="checkbox" aria-checked={idOk} onClick={() => setIdOk(v => !v)} className={`mt-3 w-full flex items-center gap-3 p-3 rounded-2xl border text-left ${idOk ? 'border-ink bg-paper' : 'border-run'}`}>
          <span className={`w-5 h-5 rounded-md border-2 grid place-items-center ${idOk ? 'bg-ink border-ink text-white' : 'border-line'}`}>{idOk && <Check size={12} strokeWidth={3} />}</span>
          <span className="text-[14px]"><span className="font-medium block">ID checked: 18 or older</span><span className="text-[12px] text-mute">Alcohol delivery. No valid ID, no handoff.</span></span>
        </button>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="soft" disabled={ageCheck && !idOk} onClick={onConfirm}><Camera size={16} /> Photo proof</Button>
        <Button disabled={!ok} onClick={onConfirm}>Confirm</Button>
      </div>
    </StepBody>
  )
}
