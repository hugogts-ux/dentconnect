import { useMemo, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, Bike, CheckCircle2, Clock, DollarSign, LayoutGrid, Percent, Search, Store as StoreIcon, Users, XCircle, X } from 'lucide-react'
import { ADMIN_MISSIONS, BRAND_DEMAND, cad, HOURLY, KPIS, MERCHANTS, RUNNERS, STORES, storeById, UNMATCHED_SAMPLES, type AdminMission, type MissionStatus } from './data'
import { useApp } from './store'
import { Avatar, Logo, MapView, Pill } from './ui'

type Range = 'today' | '7d' | '30d'
type Tab = 'missions' | 'runners' | 'merchants'

const STATUS_TONE: Record<MissionStatus, 'run' | 'ok' | 'warn' | 'mute' | 'red' | 'ink'> = {
  Searching: 'warn', 'To store': 'ink', Shopping: 'run', Delivering: 'run', Delivered: 'ok', Cancelled: 'red',
}
const ACTIVE: MissionStatus[] = ['Searching', 'To store', 'Shopping', 'Delivering']

export default function AdminDashboard() {
  const { orders, unmatched, deliveredToday, extraRevenue, toast } = useApp()
  const [range, setRange] = useState<Range>('today')
  const [tab, setTab] = useState<Tab>('missions')
  const [filter, setFilter] = useState<'all' | 'active' | 'Delivered' | 'Cancelled'>('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<AdminMission | null>(null)
  const [hover, setHover] = useState<number | null>(null)

  // Merge the live prototype orders into the ops view.
  const live: AdminMission[] = orders.map(o => ({
    id: o.id, customer: 'Alex M.', item: o.items.map(i => i.product).join(' + '), storeId: o.items[0].option.storeId,
    runner: o.stage >= 0 ? o.runner.name : undefined,
    status: o.cancelled ? 'Cancelled' : o.stage < 0 ? 'Searching' : o.stage <= 1 ? 'To store' : o.stage <= 3 ? 'Shopping' : o.stage === 4 ? 'Delivering' : 'Delivered',
    fee: o.cancelled ? 0 : o.quote.fee, goods: o.actualGoods ?? o.quote.subtotal, mins: o.quote.mins, placed: new Date(o.createdAt).toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false }), area: o.dest.area,
  }))
  const missions = [...live, ...ADMIN_MISSIONS]

  const k = KPIS[range]
  const isToday = range === 'today'
  const activeCount = missions.filter(m => ACTIVE.includes(m.status)).length
  const runnersOnline = RUNNERS.filter(r => r.status !== 'offline').length
  const runnersFree = RUNNERS.filter(r => r.status === 'online').length
  const completed = k.missions + (isToday ? deliveredToday : 0)
  const revenue = k.revenue + (isToday ? extraRevenue : 0)

  const filtered = useMemo(() => missions.filter(m =>
    (filter === 'all' || (filter === 'active' ? ACTIVE.includes(m.status) : m.status === filter)) &&
    (!q || `${m.id} ${m.customer} ${m.item} ${storeById(m.storeId).name} ${m.runner ?? ''}`.toLowerCase().includes(q.toLowerCase())),
  ), [missions, filter, q])

  const hours = HOURLY[range]
  const maxH = Math.max(...hours)
  const avgFee = revenue / completed
  const kpis = [
    { label: 'Active missions', value: String(activeCount), delta: '+2 vs last hour', up: true, icon: Activity },
    { label: 'Available runners', value: `${runnersFree} / ${runnersOnline}`, delta: `${RUNNERS.length - runnersOnline} offline`, up: true, icon: Bike },
    { label: 'Completed missions', value: completed.toLocaleString('en-CA'), delta: range === 'today' ? '+18% vs last Sun' : '+24% vs prior', up: true, icon: CheckCircle2 },
    { label: 'Revenue (fees)', value: cad(revenue), delta: `GMV ${cad(k.gmv)}`, up: true, icon: DollarSign },
    { label: 'Est. gross margin', value: `${(k.margin * 100).toFixed(1)}%`, delta: '+1.2 pts', up: true, icon: Percent },
    { label: 'Avg delivery time', value: `${k.avgMins} min`, delta: '−2 min', up: true, icon: Clock },
    { label: 'Cancellation rate', value: `${(k.cancel * 100).toFixed(1)}%`, delta: '+0.4 pts', up: false, icon: XCircle },
    { label: 'Active customers', value: k.customers.toLocaleString('en-CA'), delta: `${k.newCustomers} new`, up: true, icon: Users },
  ]

  const nav: [Tab | 'overview', string, typeof LayoutGrid][] = [['overview', 'Overview', LayoutGrid], ['missions', 'Missions', Activity], ['runners', 'Runners', Bike], ['merchants', 'Merchants', StoreIcon]]

  return (
    <div className="min-h-full bg-paper lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="hidden lg:flex flex-col gap-1 border-r border-line bg-white p-4 sticky top-16 h-[calc(100vh-64px)]">
        <div className="px-2 py-2"><Logo size={22} /></div>
        <p className="px-2 text-[12px] text-mute mb-4">Ops · Montréal launch zone</p>
        {nav.map(([id, l, I]) => (
          <button key={id} onClick={() => { if (id !== 'overview') setTab(id); document.getElementById(id === 'overview' ? 'ops-top' : 'ops-table')?.scrollIntoView({ behavior: 'smooth' }) }}
            className={`flex items-center gap-2.5 px-3 min-h-10 rounded-xl text-[14px] font-medium text-left ${id === tab ? 'bg-paper text-ink' : 'text-mute hover:text-ink hover:bg-paper/60'}`}>
            <I size={17} /> {l}
          </button>
        ))}
        <div className="mt-auto rounded-2xl bg-ink text-white p-4">
          <p className="text-[12px] text-white/60">Launch zone</p>
          <p className="font-medium text-[14px]">Griffintown + Downtown</p>
          <p className="text-[12px] text-white/60 mt-1">4.1 km² · 14 merchants mapped</p>
        </div>
      </aside>

      <main className="min-w-0 px-4 sm:px-8 py-6" id="ops-top">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] text-mute">Sunday · Founders’ view · prototype data</p>
            <h1 className="font-display text-[30px] sm:text-[36px] font-bold tracking-[-0.03em] leading-tight text-balance">
              {completed.toLocaleString('en-CA')} missions, {(k.margin * 100).toFixed(0)}% margin, {k.avgMins}-min average.
            </h1>
          </div>
          <div className="flex p-1 bg-white border border-line rounded-2xl" role="radiogroup" aria-label="Time range">
            {(['today', '7d', '30d'] as Range[]).map(r => (
              <button key={r} role="radio" aria-checked={range === r} onClick={() => setRange(r)}
                className={`px-4 min-h-10 rounded-xl text-[14px] font-medium ${range === r ? 'bg-ink text-white' : 'text-mute hover:text-ink'}`}>
                {r === 'today' ? 'Today' : r === '7d' ? '7 days' : '30 days'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 xl:grid-cols-4 gap-3">
          {kpis.map(({ label, value, delta, up, icon: I }) => (
            <div key={label} className="bg-white rounded-[20px] border border-line p-4">
              <div className="flex items-center justify-between text-mute"><span className="text-[13px]">{label}</span><I size={16} /></div>
              <p className="mt-2 font-display text-[clamp(22px,3vw,30px)] font-semibold tracking-tight tnum whitespace-nowrap">{value}</p>
              <p className={`mt-0.5 text-[12px] flex items-center gap-0.5 ${up ? 'text-emerald-700' : 'text-red-600'}`}>
                {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{delta}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3">
          <div className="bg-white rounded-[20px] border border-line p-5 flex flex-col">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-[17px] font-semibold tracking-tight">Missions by hour</h2>
                <p className="text-[12px] text-mute">{isToday ? 'Today so far, 7:00 to now' : `Average per hour, ${range === '7d' ? 'last 7 days' : 'last 30 days'}`}</p>
              </div>
              <span className="text-[13px] text-mute tnum">{hover !== null ? `${7 + hover}:00 · ${hours[hover]} missions` : `Peak ${maxH} / h`}</span>
            </div>
            <div className="mt-5 h-44 xl:h-auto xl:flex-1 xl:min-h-44 flex items-end gap-[5px]" onMouseLeave={() => setHover(null)}>
              {hours.map((v, i) => (
                <button key={i} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} aria-label={`${7 + i}:00, ${v} missions`} className="flex-1 h-full flex flex-col justify-end group">
                  <span className={`block w-full rounded-t-md transition-colors ${v === 0 ? 'bg-line/60 h-1' : hover === i ? 'bg-run' : isToday && i === 9 ? 'bg-run/80' : 'bg-ink/85 group-hover:bg-ink'}`} style={v ? { height: `${(v / maxH) * 100}%` } : undefined} />
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-mute tnum"><span>7:00</span><span>11:00</span><span>15:00</span><span>19:00</span><span>22:00</span></div>
          </div>

          <div className="bg-white rounded-[20px] border border-line overflow-hidden flex flex-col">
            <div className="p-5 pb-3 flex items-center justify-between">
              <div>
                <h2 className="font-display text-[17px] font-semibold tracking-tight">Live zone</h2>
                <p className="text-[12px] text-mute">{activeCount} active · {runnersFree} runners free</p>
              </div>
              <Pill tone="ok"><span className="w-1.5 h-1.5 rounded-full bg-ok animate-pulse" /> Live</Pill>
            </div>
            <div className="flex-1 min-h-[200px]">
              <MapView showAllStores extraPins={[{ x: 176, y: 150 }, { x: 250, y: 96 }, { x: 214, y: 236 }, { x: 290, y: 190 }]} />
            </div>
          </div>
        </div>

        <div className="mt-4 bg-white rounded-[20px] border border-line p-5">
          <h2 className="font-display text-[17px] font-semibold tracking-tight">Unit economics · average mission</h2>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['Fee charged', cad(avgFee), 'Range $6.99–$12.99'],
              ['Runner payout', `−${cad(avgFee * 0.72)}`, '72% of fee + tips'],
              ['Payments & insurance', `−${cad(avgFee * 0.068)}`, 'Goods processing offset by RUN card'],
              ['Gross profit', cad(avgFee * k.margin), `${(k.margin * 100).toFixed(1)}% of fee`],
            ].map(([l, v, d], i) => (
              <div key={l} className={i === 3 ? 'rounded-2xl bg-run-soft p-3 -m-3 md:m-0' : ''}>
                <p className="text-[12px] text-mute">{l}</p>
                <p className={`font-display text-[22px] font-semibold tnum ${i === 3 ? 'text-run-deep' : ''}`}>{v}</p>
                <p className="text-[12px] text-mute">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 h-2.5 rounded-full overflow-hidden flex">
            <span className="bg-ink" style={{ width: '72%' }} /><span className="bg-mute/50" style={{ width: `${(1 - 0.72 - k.margin) * 100}%` }} /><span className="bg-run" style={{ width: `${k.margin * 100}%` }} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-3">
          <div className="bg-white rounded-[20px] border border-line p-5">
            <h2 className="font-display text-[17px] font-semibold tracking-tight">Most requested brands</h2>
            <p className="text-[12px] text-mute">Last 7 days · none are partners yet: each is a partnership lead</p>
            <div className="mt-4 space-y-2.5">
              {(() => {
                const live: Record<string, number> = {}
                orders.forEach(o => o.items.forEach(i => { if (i.brand) live[i.brand] = (live[i.brand] ?? 0) + 1 }))
                const rows = BRAND_DEMAND.map(([b, n]) => [b, n + (live[b] ?? 0)] as [string, number])
                Object.keys(live).filter(b => !rows.some(r => r[0] === b)).forEach(b => rows.push([b, live[b]]))
                rows.sort((a, b) => b[1] - a[1])
                const max = rows[0][1]
                return rows.map(([b, n]) => (
                  <div key={b} className="grid grid-cols-[88px_minmax(0,1fr)_36px] items-center gap-3 text-[14px]">
                    <span className="font-medium truncate">{b}</span>
                    <span className="h-2.5 rounded-full bg-paper overflow-hidden"><span className={`block h-full rounded-full ${live[b] ? 'bg-run' : 'bg-ink'}`} style={{ width: `${(n / max) * 100}%` }} /></span>
                    <span className="tnum text-right text-mute">{n}</span>
                  </div>
                ))
              })()}
            </div>
          </div>
          <div className="bg-white rounded-[20px] border border-line p-5">
            <h2 className="font-display text-[17px] font-semibold tracking-tight">Requests outside the catalogue</h2>
            <p className="text-[12px] text-mute">Runners still went and found them. These tell us which shops to map next.</p>
            <ul className="mt-3 divide-y divide-line">
              {[...unmatched, ...UNMATCHED_SAMPLES].slice(0, 6).map((u, i) => (
                <li key={u} className="py-2.5 flex items-center gap-3 text-[14px]">
                  <span className="flex-1 min-w-0 truncate">{u}</span>
                  {i < unmatched.length ? <Pill tone="run">just now</Pill> : <span className="text-[12px] text-mute">fulfilled</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div id="ops-table" className="mt-4 bg-white rounded-[20px] border border-line">
          <div className="p-4 sm:p-5 flex flex-wrap items-center gap-3 justify-between border-b border-line">
            <div className="flex gap-1 p-1 bg-paper rounded-2xl" role="tablist">
              {(['missions', 'runners', 'merchants'] as Tab[]).map(t => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 min-h-10 rounded-xl text-[14px] font-medium capitalize ${tab === t ? 'bg-white shadow-sm' : 'text-mute'}`}>{t}</button>
              ))}
            </div>
            {tab === 'missions' && (
              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex gap-1">
                  {(['all', 'active', 'Delivered', 'Cancelled'] as const).map(f => (
                    <button key={f} onClick={() => setFilter(f)} className={`px-3 min-h-9 rounded-full text-[13px] font-medium border capitalize ${filter === f ? 'bg-ink text-white border-ink' : 'border-line text-mute'}`}>{f.toLowerCase()}</button>
                  ))}
                </div>
                <label className="flex items-center gap-2 px-3 min-h-10 rounded-xl bg-paper">
                  <Search size={15} className="text-mute" />
                  <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search missions" className="bg-transparent outline-none text-[16px] sm:text-[14px] w-36" aria-label="Search missions" />
                </label>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            {tab === 'missions' && (
              <table className="w-full text-[14px] min-w-[760px]">
                <thead className="text-left text-[12px] text-mute">
                  <tr>{['Mission', 'Item', 'Store', 'Runner', 'Status', 'Placed', 'Fee', 'Goods'].map(h => <th key={h} className={`font-medium px-5 py-3 ${['Fee', 'Goods'].includes(h) ? 'text-right' : ''}`}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {filtered.map(m => (
                    <tr key={m.id} onClick={() => setOpen(m)} className="border-t border-line hover:bg-paper/60 cursor-pointer">
                      <td className="px-5 py-3 font-medium whitespace-nowrap">{m.id}{live.some(l => l.id === m.id) && <span className="ml-1.5"><Pill tone="run">you</Pill></span>}<span className="block text-[12px] text-mute font-normal">{m.customer}</span></td>
                      <td className="px-5 py-3 max-w-[220px] truncate">{m.item}</td>
                      <td className="px-5 py-3 whitespace-nowrap">{storeById(m.storeId).name}<span className="block text-[12px] text-mute">{m.area}</span></td>
                      <td className="px-5 py-3 whitespace-nowrap">{m.runner ?? <span className="text-mute">Matching…</span>}</td>
                      <td className="px-5 py-3"><Pill tone={STATUS_TONE[m.status]}>{m.status}</Pill></td>
                      <td className="px-5 py-3 tnum text-mute">{m.placed}</td>
                      <td className="px-5 py-3 tnum text-right">{cad(m.fee)}</td>
                      <td className="px-5 py-3 tnum text-right">{m.goods ? cad(m.goods) : '—'}</td>
                    </tr>
                  ))}
                  {filtered.length === 0 && <tr><td colSpan={8} className="px-5 py-10 text-center text-mute">No missions match.</td></tr>}
                </tbody>
              </table>
            )}
            {tab === 'runners' && (
              <table className="w-full text-[14px] min-w-[680px]">
                <thead className="text-left text-[12px] text-mute"><tr>{['Runner', 'Status', 'Zone', 'Vehicle', 'Rating', 'Missions', 'Earned today'].map(h => <th key={h} className={`font-medium px-5 py-3 ${['Rating', 'Missions', 'Earned today'].includes(h) ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
                <tbody>
                  {RUNNERS.map(r => (
                    <tr key={r.id} className="border-t border-line">
                      <td className="px-5 py-3"><span className="flex items-center gap-2.5"><Avatar initials={r.initials} hue={r.hue} size={32} /><span className="font-medium whitespace-nowrap">{r.name}</span></span></td>
                      <td className="px-5 py-3"><Pill tone={r.status === 'online' ? 'ok' : r.status === 'on mission' ? 'run' : 'mute'}>{r.status}</Pill></td>
                      <td className="px-5 py-3">{r.area}</td>
                      <td className="px-5 py-3 text-mute whitespace-nowrap">{r.vehicle}</td>
                      <td className="px-5 py-3 tnum text-right">{r.rating.toFixed(2)}</td>
                      <td className="px-5 py-3 tnum text-right">{r.missions}</td>
                      <td className="px-5 py-3 tnum text-right">{cad(r.earningsToday)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab === 'merchants' && (
              <table className="w-full text-[14px] min-w-[680px]">
                <thead className="text-left text-[12px] text-mute"><tr>{['Merchant', 'Category', 'Zone', 'Relationship', 'Missions (30d)', 'GMV (30d)', 'Avg in-store'].map(h => <th key={h} className={`font-medium px-5 py-3 ${h.includes('(') || h.startsWith('Avg') ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
                <tbody>
                  {MERCHANTS.map(m => {
                    const s = storeById(m.storeId)
                    return (
                      <tr key={m.storeId} className="border-t border-line">
                        <td className="px-5 py-3 font-medium whitespace-nowrap">{s.name}<span className="block text-[12px] text-mute font-normal">{s.address}</span></td>
                        <td className="px-5 py-3 capitalize">{s.category}</td>
                        <td className="px-5 py-3">{s.area}</td>
                        <td className="px-5 py-3">{m.partner ? <Pill tone="ok">Partner</Pill> : <button onClick={() => toast(`Partnership pitch queued for ${s.name}`, 'ok')} className="text-[13px] font-medium text-run hover:underline">Invite to partner</button>}</td>
                        <td className="px-5 py-3 tnum text-right">{m.orders}</td>
                        <td className="px-5 py-3 tnum text-right">{m.gmv ? cad(m.gmv) : '—'}</td>
                        <td className="px-5 py-3 tnum text-right">{m.avgWait} min</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
          <p className="px-5 py-3 text-[12px] text-mute border-t border-line">{STORES.length} merchants mapped in the launch zone · all names and figures are prototype data.</p>
        </div>
      </main>

      {open && <MissionDrawer m={open} onClose={() => setOpen(null)} onAction={(a) => { toast(`${a}: ${open.id}`, 'ok'); setOpen(null) }} />}
    </div>
  )
}

function MissionDrawer({ m, onClose, onAction }: { m: AdminMission; onClose: () => void; onAction: (a: string) => void }) {
  const s = storeById(m.storeId)
  const payout = m.fee * 0.72
  const proc = m.fee * 0.068
  const steps: MissionStatus[] = ['Searching', 'To store', 'Shopping', 'Delivering', 'Delivered']
  const idx = steps.indexOf(m.status)
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button className="absolute inset-0 bg-black/30 animate-fade" onClick={onClose} aria-label="Close" />
      <div className="relative w-full max-w-md h-full bg-white overflow-y-auto p-6 animate-rise shadow-2xl" role="dialog" aria-label={`Mission ${m.id}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[12px] text-mute">{m.customer} · placed {m.placed}</p>
            <h3 className="font-display text-[24px] font-bold tracking-tight">{m.id}</h3>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-paper grid place-items-center" aria-label="Close"><X size={18} /></button>
        </div>
        <Pill tone={STATUS_TONE[m.status]}>{m.status}</Pill>
        <div className="mt-5 h-40 rounded-2xl overflow-hidden border border-line"><MapView stores={[s]} highlight={s.id} /></div>
        <div className="mt-5 space-y-1 text-[14px]">
          {[['Item', m.item], ['Store', `${s.name}, ${s.address}`], ['Runner', m.runner ?? 'Matching…'], ['Delivery time', m.mins ? `${m.mins} min` : '—']].map(([l, v]) => (
            <div key={l} className="flex justify-between gap-4 py-1.5 border-b border-line"><span className="text-mute">{l}</span><span className="text-right">{v}</span></div>
          ))}
        </div>
        {m.status !== 'Cancelled' && (
          <ol className="mt-5 flex justify-between">
            {steps.map((st, i) => (
              <li key={st} className="flex-1 text-center">
                <span className={`block mx-auto w-3 h-3 rounded-full ${i <= idx ? 'bg-run' : 'bg-line'}`} />
                <span className="block mt-1 text-[11px] text-mute">{st}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-5 rounded-2xl bg-paper p-4 text-[14px] space-y-1">
          <p className="font-semibold mb-1">Economics</p>
          {[['Goods (pass-through)', m.goods ? cad(m.goods) : '—'], ['Fee', cad(m.fee)], ['Runner payout', `−${cad(payout)}`], ['Payments & insurance', `−${cad(proc)}`]].map(([l, v]) => (
            <div key={l} className="flex justify-between"><span className="text-mute">{l}</span><span className="tnum">{v}</span></div>
          ))}
          <div className="flex justify-between pt-1 border-t border-line font-semibold"><span>Gross profit</span><span className="tnum">{cad(m.fee - payout - proc)}</span></div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button onClick={() => onAction('Runner reassigned')} className="min-h-11 rounded-2xl border border-line text-[14px] font-medium">Reassign runner</button>
          <button onClick={() => onAction('Customer contacted')} className="min-h-11 rounded-2xl border border-line text-[14px] font-medium">Contact customer</button>
          <button onClick={() => onAction('Partial refund issued')} className="min-h-11 rounded-2xl border border-line text-[14px] font-medium">Refund</button>
          <button onClick={() => onAction('Escalated to on-call')} className="min-h-11 rounded-2xl bg-ink text-white text-[14px] font-medium">Escalate</button>
        </div>
      </div>
    </div>
  )
}
