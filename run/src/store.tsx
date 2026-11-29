import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { RUNNERS, type CategoryId, type Option, type Quote, type Runner, type Lang, STRINGS, type StringKey } from './data'

export interface OrderItem { product: string; detail: string; category: CategoryId; option: Option; custom: boolean }
export type Substitution = 'best' | 'ask' | 'none'

export interface Order {
  id: string
  request: string
  items: OrderItem[]
  quote: Quote
  budget: number
  substitution: Substitution
  note: string
  stage: number // -1 searching for a runner, 0..5 per STAGES
  stageAt: number
  controlled: boolean // true once the Runner app has taken this mission
  runner: Runner
  cancelled: boolean
  rating?: number
  tip?: number
  createdAt: number
  actualGoods?: number
}

interface Toast { id: number; text: string; tone?: 'ok' | 'info' | 'warn' }

interface Ctx {
  orders: Order[]
  active?: Order
  place: (o: Omit<Order, 'id' | 'stage' | 'stageAt' | 'controlled' | 'runner' | 'cancelled' | 'createdAt'>) => Order
  setStage: (id: string, stage: number, extra?: Partial<Order>) => void
  advance: (id: string) => void
  update: (id: string, patch: Partial<Order>) => void
  cancel: (id: string) => void
  toast: (text: string, tone?: Toast['tone']) => void
  toasts: Toast[]
  deliveredToday: number
  bumpDelivered: (fee: number) => void
  extraRevenue: number
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: StringKey) => string
  now: number
}

const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)

// How long each stage lasts when the simulation drives it (ms). Index = current stage, from -1.
const AUTO: Record<number, number> = { [-1]: 3500, 0: 4500, 1: 9000, 2: 9000, 3: 4000, 4: 11000 }
export const stageDuration = (stage: number) => AUTO[stage] ?? 8000

let seq = 2420

export function AppProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [deliveredToday, setDelivered] = useState(0)
  const [extraRevenue, setExtraRevenue] = useState(0)
  const [lang, setLang] = useState<Lang>('en')
  const [now, setNow] = useState(() => Date.now())
  const tid = useRef(0)

  useEffect(() => {
    const h = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(h)
  }, [])

  const toast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = ++tid.current
    setToasts(t => [...t, { id, text, tone }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800)
  }, [])

  const update = useCallback((id: string, patch: Partial<Order>) => {
    setOrders(os => os.map(o => (o.id === id ? { ...o, ...patch } : o)))
  }, [])

  const setStage = useCallback((id: string, stage: number, extra?: Partial<Order>) => {
    setOrders(os => os.map(o => (o.id === id ? { ...o, ...extra, stage, stageAt: Date.now() } : o)))
  }, [])

  const advance = useCallback((id: string) => {
    setOrders(os => os.map(o => (o.id === id && o.stage < 5 ? { ...o, stage: o.stage + 1, stageAt: Date.now() } : o)))
  }, [])

  const cancel = useCallback((id: string) => update(id, { cancelled: true }), [update])

  const place: Ctx['place'] = useCallback(o => {
    const order: Order = { ...o, id: `M-${++seq}`, stage: -1, stageAt: Date.now(), controlled: false, runner: RUNNERS[0], cancelled: false, createdAt: Date.now() }
    setOrders(os => [order, ...os])
    return order
  }, [])

  const bumpDelivered = useCallback((fee: number) => {
    setDelivered(n => n + 1)
    setExtraRevenue(r => r + fee)
  }, [])

  const active = orders.find(o => !o.cancelled && o.stage < 5) ?? orders.find(o => !o.cancelled && o.stage === 5 && o.rating === undefined)

  // Simulation clock: advances the live order unless the Runner app is driving it.
  useEffect(() => {
    if (!active || active.controlled || active.cancelled || active.stage >= 5) return
    if (now - active.stageAt > stageDuration(active.stage)) {
      const next = active.stage + 1
      setStage(active.id, next)
      if (next === 5) bumpDelivered(active.quote.fee)
    }
  }, [now, active, setStage, bumpDelivered])

  const t = useCallback((k: StringKey) => STRINGS[lang][k], [lang])

  const value = useMemo<Ctx>(
    () => ({ orders, active, place, setStage, advance, update, cancel, toast, toasts, deliveredToday, bumpDelivered, extraRevenue, lang, setLang, t, now }),
    [orders, active, place, setStage, advance, update, cancel, toast, toasts, deliveredToday, bumpDelivered, extraRevenue, lang, t, now],
  )
  return <C.Provider value={value}>{children}</C.Provider>
}
