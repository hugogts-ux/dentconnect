// RUN prototype data. Every merchant, runner and figure here is fictional sample data.

export type Lang = 'en' | 'fr'
export const STRINGS = {
  en: {
    tagline: 'Anything. Anywhere. Now.',
    whatDoYouNeed: 'What do you need?',
    getItForMe: 'Get it for me',
    deliverTo: 'Deliver to',
    analyzing: 'Understanding your request',
    confirm: 'Confirm mission',
  },
  // French strings land here for the Québec launch; keys mirror `en`.
  fr: {
    tagline: 'Tout. Partout. Maintenant.',
    whatDoYouNeed: 'De quoi avez-vous besoin ?',
    getItForMe: 'Allez le chercher',
    deliverTo: 'Livrer à',
    analyzing: 'Analyse de votre demande',
    confirm: 'Confirmer la mission',
  },
} as const
export type StringKey = keyof typeof STRINGS.en

export type CategoryId =
  | 'groceries' | 'bakery' | 'pharmacy' | 'electronics' | 'flowers' | 'convenience' | 'parcel' | 'anything'

export const CATEGORIES: { id: CategoryId; label: string; prompt: string }[] = [
  { id: 'groceries', label: 'Groceries', prompt: 'Milk, eggs and two avocados' },
  { id: 'bakery', label: 'Bakery', prompt: 'I need fresh croissants' },
  { id: 'pharmacy', label: 'Pharmacy', prompt: 'Ibuprofen and throat lozenges' },
  { id: 'electronics', label: 'Electronics', prompt: 'Get me a USB-C cable, 2 metres' },
  { id: 'flowers', label: 'Flowers', prompt: 'Pick up flowers, something seasonal' },
  { id: 'convenience', label: 'Convenience', prompt: 'A compact umbrella, it’s pouring' },
  { id: 'anything', label: 'Anything else', prompt: '' },
]

export const EXAMPLES = [
  'Get me a USB-C cable',
  'I need fresh croissants',
  'Pick up flowers',
  'Find an iPhone nearby',
  'Pick up my package',
]

export interface Point { x: number; y: number }

export interface Store {
  id: string
  name: string
  category: CategoryId
  address: string
  area: 'Griffintown' | 'Downtown' | 'Little Burgundy' | 'Old Montréal'
  km: number
  rating: number
  pos: Point
  hours: string
}

// Map coordinates live in a 400 × 300 canvas: Downtown to the north, Griffintown and the canal to the south.
export const HOME: Point = { x: 236, y: 214 }
export const HOME_ADDRESS = '1050 Rue Wellington, Apt 1204'
export const HOME_AREA = 'Griffintown, Montréal'

export const STORES: Store[] = [
  { id: 'griffon', name: 'Boulangerie Griffon', category: 'bakery', address: '1720 Rue Notre-Dame O', area: 'Griffintown', km: 0.6, rating: 4.9, pos: { x: 196, y: 186 }, hours: 'Open until 7 pm' },
  { id: 'canal-patisserie', name: 'Pâtisserie du Canal', category: 'bakery', address: '1990 Rue William', area: 'Griffintown', km: 1.1, rating: 4.7, pos: { x: 150, y: 222 }, hours: 'Open until 6 pm' },
  { id: 'fleur-wellington', name: 'Fleuriste Wellington', category: 'flowers', address: '1180 Rue Wellington', area: 'Griffintown', km: 0.4, rating: 4.8, pos: { x: 262, y: 222 }, hours: 'Open until 8 pm' },
  { id: 'atelier-peel', name: 'Atelier Floral Peel', category: 'flowers', address: '1255 Rue Peel', area: 'Downtown', km: 1.9, rating: 4.9, pos: { x: 212, y: 82 }, hours: 'Open until 7 pm' },
  { id: 'pharm-griffin', name: 'Pharmacie Griffintown', category: 'pharmacy', address: '1405 Rue Ottawa', area: 'Griffintown', km: 0.5, rating: 4.6, pos: { x: 214, y: 236 }, hours: 'Open until 10 pm' },
  { id: 'pharm-peel', name: 'Pharmacie Peel–Sainte-Catherine', category: 'pharmacy', address: '1100 Rue Sainte-Catherine O', area: 'Downtown', km: 1.7, rating: 4.5, pos: { x: 238, y: 72 }, hours: 'Open 24 h' },
  { id: 'electro-cv', name: 'Électro Centre-Ville', category: 'electronics', address: '977 Rue Sainte-Catherine O', area: 'Downtown', km: 1.8, rating: 4.6, pos: { x: 262, y: 66 }, hours: 'Open until 9 pm' },
  { id: 'circuit-bonaventure', name: 'Circuit Tech Bonaventure', category: 'electronics', address: '1000 Rue De La Gauchetière O', area: 'Downtown', km: 1.3, rating: 4.4, pos: { x: 290, y: 112 }, hours: 'Open until 8 pm' },
  { id: 'dep-ottawa', name: 'Dépanneur Ottawa', category: 'convenience', address: '1580 Rue Ottawa', area: 'Griffintown', km: 0.3, rating: 4.5, pos: { x: 222, y: 228 }, hours: 'Open until 2 am' },
  { id: 'dep-guy', name: 'Dépanneur 24h Guy', category: 'convenience', address: '1430 Rue Guy', area: 'Downtown', km: 1.6, rating: 4.2, pos: { x: 126, y: 104 }, hours: 'Open 24 h' },
  { id: 'marche-griffin', name: 'Marché Griffin', category: 'groceries', address: '1600 Rue Notre-Dame O', area: 'Griffintown', km: 0.5, rating: 4.7, pos: { x: 206, y: 172 }, hours: 'Open until 10 pm' },
  { id: 'epicerie-peel', name: 'Épicerie Fine Peel', category: 'groceries', address: '1400 Rue Peel', area: 'Downtown', km: 1.6, rating: 4.8, pos: { x: 196, y: 96 }, hours: 'Open until 9 pm' },
  { id: 'relais-wellington', name: 'Point Relais Wellington', category: 'parcel', address: '1300 Rue Wellington', area: 'Griffintown', km: 0.7, rating: 4.3, pos: { x: 292, y: 232 }, hours: 'Open until 6 pm' },
  { id: 'kiosque-bonaventure', name: 'Kiosque Colis Bonaventure', category: 'parcel', address: '800 Rue De La Gauchetière O', area: 'Downtown', km: 1.4, rating: 4.1, pos: { x: 318, y: 120 }, hours: 'Open until 7 pm' },
]

export const storeById = (id: string) => STORES.find(s => s.id === id)!

interface CatalogEntry {
  keys: string[]
  category: CategoryId
  product: string
  detail: string
  prices: Record<string, number> // by store id
  shopMins: number
}

const CATALOG: CatalogEntry[] = [
  { keys: ['iphone'], category: 'electronics', product: 'iPhone 17 · 256 GB', detail: 'Sealed, Canadian model, colour to confirm', prices: { 'electro-cv': 1279.0, 'circuit-bonaventure': 1299.0 }, shopMins: 12 },
  { keys: ['usb-c', 'usb c', 'usbc', 'cable', 'lightning'], category: 'electronics', product: 'USB-C to USB-C cable · 2 m', detail: 'Braided, 100 W charging, USB 3.2', prices: { 'electro-cv': 24.99, 'circuit-bonaventure': 19.99 }, shopMins: 6 },
  { keys: ['charger', 'adapter', 'chargeur'], category: 'electronics', product: 'USB-C 30 W wall charger', detail: 'GaN, compact, Canadian plug', prices: { 'electro-cv': 34.99, 'circuit-bonaventure': 32.99 }, shopMins: 6 },
  { keys: ['headphone', 'earbud', 'airpod', 'écouteur'], category: 'electronics', product: 'Wireless earbuds · noise cancelling', detail: 'Mid-range, best-reviewed in stock', prices: { 'electro-cv': 179.99, 'circuit-bonaventure': 169.99 }, shopMins: 8 },
  { keys: ['croissant'], category: 'bakery', product: 'Butter croissants × 4', detail: 'Baked this morning, boxed', prices: { griffon: 13.8, 'canal-patisserie': 15.6 }, shopMins: 4 },
  { keys: ['baguette', 'bread', 'pain', 'sourdough'], category: 'bakery', product: 'Traditional baguette × 2', detail: 'Fresh from the afternoon bake', prices: { griffon: 7.5, 'canal-patisserie': 8.2 }, shopMins: 4 },
  { keys: ['pastr', 'cake', 'gâteau', 'bakery', 'boulangerie'], category: 'bakery', product: 'Pastry box · 6 pieces', detail: 'Baker’s selection', prices: { griffon: 24.0, 'canal-patisserie': 27.5 }, shopMins: 5 },
  { keys: ['rose'], category: 'flowers', product: 'A dozen red roses', detail: 'Wrapped, with card', prices: { 'fleur-wellington': 69.0, 'atelier-peel': 74.0 }, shopMins: 7 },
  { keys: ['flower', 'bouquet', 'fleur', 'tulip', 'peony'], category: 'flowers', product: 'Seasonal bouquet · medium', detail: 'Florist’s choice, wrapped, with card', prices: { 'fleur-wellington': 45.0, 'atelier-peel': 55.0 }, shopMins: 7 },
  { keys: ['prescription', 'ordonnance'], category: 'pharmacy', product: 'Prescription pickup', detail: 'Ready under your name · ID check at door', prices: { 'pharm-griffin': 0, 'pharm-peel': 0 }, shopMins: 6 },
  { keys: ['ibuprofen', 'advil', 'tylenol', 'acetaminophen', 'painkiller', 'lozenge', 'pharmacy', 'medicine', 'cold'], category: 'pharmacy', product: 'Ibuprofen 200 mg · 50 tablets', detail: 'Plus honey-lemon lozenges if requested', prices: { 'pharm-griffin': 11.49, 'pharm-peel': 12.99 }, shopMins: 6 },
  { keys: ['umbrella', 'parapluie'], category: 'convenience', product: 'Compact umbrella', detail: 'Auto open/close, black', prices: { 'dep-ottawa': 14.99, 'dep-guy': 12.99 }, shopMins: 3 },
  { keys: ['batter', 'pile'], category: 'convenience', product: 'AA batteries × 8', detail: 'Alkaline', prices: { 'dep-ottawa': 12.49, 'dep-guy': 11.99 }, shopMins: 3 },
  { keys: ['snack', 'chips', 'drink', 'water', 'ice', 'convenience', 'dépanneur'], category: 'convenience', product: 'Convenience run', detail: 'Items as listed in your request', prices: { 'dep-ottawa': 18.0, 'dep-guy': 16.5 }, shopMins: 4 },
  { keys: ['milk', 'egg', 'avocado', 'grocer', 'lait', 'oeuf', 'fruit', 'vegetable', 'coffee'], category: 'groceries', product: 'Grocery basket', detail: 'Milk 2 L, a dozen eggs, 2 avocados', prices: { 'marche-griffin': 17.85, 'epicerie-peel': 21.4 }, shopMins: 9 },
  { keys: ['package', 'parcel', 'colis', 'pick up my', 'return'], category: 'parcel', product: 'Parcel pickup · up to 10 kg', detail: 'Bring tracking code · pickup authorization', prices: { 'relais-wellington': 0, 'kiosque-bonaventure': 0 }, shopMins: 3 },
]

export interface Option { storeId: string; price: number; km: number; mins: number }
export interface MatchedItem {
  id: string
  category: CategoryId
  product: string
  detail: string
  options: Option[]
  custom: boolean
}

const etaFor = (km: number, shopMins: number) => Math.round(9 + km * 5 + shopMins)

export function analyze(text: string): MatchedItem[] {
  const q = text.toLowerCase()
  // Split on "and" / "+" / commas so "croissants and flowers" becomes a two-stop mission.
  const parts = q.split(/\s+and\s+|\s*\+\s*|,\s*(?=\D)|\s+et\s+/).filter(Boolean)
  const found: MatchedItem[] = []
  const seen = new Set<CatalogEntry>()
  for (const part of parts.length ? parts : [q]) {
    const entry = CATALOG.find(c => c.keys.some(k => part.includes(k)))
    if (entry && !seen.has(entry)) {
      seen.add(entry)
      const options = Object.entries(entry.prices).map(([storeId, price]) => {
        const s = storeById(storeId)
        return { storeId, price, km: s.km, mins: etaFor(s.km, entry.shopMins) }
      })
      found.push({ id: `i${found.length}`, category: entry.category, product: entry.product, detail: entry.detail, options, custom: false })
    }
  }
  if (found.length === 0) {
    // Unknown request: RUN still takes it, with a runner-confirmed estimate.
    const options = ['dep-ottawa', 'marche-griffin', 'dep-guy'].map(id => {
      const s = storeById(id)
      return { storeId: id, price: id === 'dep-guy' ? 22 : 25, km: s.km, mins: etaFor(s.km, 8) }
    })
    found.push({ id: 'i0', category: 'anything', product: capitalize(text.trim()) || 'Custom request', detail: 'Your runner will confirm the exact item and price before buying', options, custom: true })
  }
  return found.slice(0, 3)
}

export type Strategy = 'closest' | 'cheapest' | 'specific'
export function pick(item: MatchedItem, strategy: Strategy, chosen?: string): Option {
  if (strategy === 'specific' && chosen) return item.options.find(o => o.storeId === chosen) ?? item.options[0]
  const sorted = [...item.options].sort((a, b) => (strategy === 'cheapest' ? a.price - b.price || a.km - b.km : a.km - b.km))
  return sorted[0]
}

export interface Quote {
  subtotal: number
  taxes: number
  fee: number
  total: number
  mins: number
  runnerPay: number
  stops: number
}

export function quote(items: { option: Option; category: CategoryId }[]): Quote {
  const subtotal = items.reduce((s, i) => s + i.option.price, 0)
  const maxKm = Math.max(...items.map(i => i.option.km))
  const stops = items.length
  const highValue = subtotal > 400
  let raw = 6.99 + Math.max(0, maxKm - 0.8) * 1.6 + (stops - 1) * 2.5 + (highValue ? 2 : 0)
  raw = Math.min(12.99, Math.max(6.99, raw))
  const fee = Math.max(6.99, Math.round(raw) - 0.01)
  // Québec sales tax on taxable goods: GST 5% + QST 9.975%. Food basics and prescriptions are zero-rated.
  const taxable = items.reduce((s, i) => s + (['bakery', 'groceries', 'parcel'].includes(i.category) || i.option.price === 0 ? 0 : i.option.price), 0)
  const taxes = round2(taxable * 0.14975)
  const mins = Math.max(...items.map(i => i.option.mins)) + (stops - 1) * 7
  const runnerPay = round2(fee * 0.72 + 1.5 * (stops - 1))
  return { subtotal: round2(subtotal), taxes, fee, total: round2(subtotal + taxes + fee), mins, runnerPay, stops }
}

export const STAGES = [
  { key: 'accepted', label: 'Order accepted', sub: 'Your runner is confirmed' },
  { key: 'toStore', label: 'Heading to store', sub: 'On foot and by bike' },
  { key: 'shopping', label: 'Shopping', sub: 'Finding the best match' },
  { key: 'purchased', label: 'Item purchased', sub: 'Receipt uploaded' },
  { key: 'onTheWay', label: 'On the way', sub: 'Heading to your door' },
  { key: 'delivered', label: 'Delivered', sub: 'Enjoy' },
] as const

export interface Runner {
  id: string
  name: string
  initials: string
  hue: number
  rating: number
  missions: number
  vehicle: string
  area: string
  status: 'online' | 'on mission' | 'offline'
  earningsToday: number
}

export const RUNNERS: Runner[] = [
  { id: 'r1', name: 'Léa Tremblay', initials: 'LT', hue: 18, rating: 4.97, missions: 412, vehicle: 'E-bike', area: 'Griffintown', status: 'on mission', earningsToday: 118.4 },
  { id: 'r2', name: 'Karim Haddad', initials: 'KH', hue: 210, rating: 4.93, missions: 287, vehicle: 'Bike', area: 'Downtown', status: 'on mission', earningsToday: 96.2 },
  { id: 'r3', name: 'Sofia Moreau', initials: 'SM', hue: 150, rating: 4.99, missions: 538, vehicle: 'E-scooter', area: 'Downtown', status: 'online', earningsToday: 132.75 },
  { id: 'r4', name: 'Jonah Bélanger', initials: 'JB', hue: 260, rating: 4.88, missions: 164, vehicle: 'On foot + metro', area: 'Downtown', status: 'online', earningsToday: 54.1 },
  { id: 'r5', name: 'Amina Diallo', initials: 'AD', hue: 330, rating: 4.95, missions: 301, vehicle: 'E-bike', area: 'Griffintown', status: 'on mission', earningsToday: 87.35 },
  { id: 'r6', name: 'Thomas Nguyen', initials: 'TN', hue: 45, rating: 4.9, missions: 223, vehicle: 'Bike', area: 'Griffintown', status: 'online', earningsToday: 71.9 },
  { id: 'r7', name: 'Camille Roy', initials: 'CR', hue: 190, rating: 4.86, missions: 98, vehicle: 'On foot', area: 'Downtown', status: 'offline', earningsToday: 0 },
  { id: 'r8', name: 'Marc-Antoine Gagnon', initials: 'MG', hue: 100, rating: 4.92, missions: 356, vehicle: 'E-bike', area: 'Downtown', status: 'offline', earningsToday: 0 },
]

export const RUNNER_START: Point = { x: 176, y: 150 }

// Missions offered to the runner app (besides any live customer order).
export interface OfferedMission {
  id: string
  title: string
  storeId: string
  dropAddress: string
  dropArea: string
  drop: Point
  budget: number
  pay: number
  km: number
  mins: number
  instructions: string[]
  customer: string
}

export const OFFERS: OfferedMission[] = [
  { id: 'M-2417', title: 'Butter croissants × 6 + baguette', storeId: 'griffon', dropAddress: '1500 Rue Basin', dropArea: 'Griffintown', drop: { x: 170, y: 240 }, budget: 32, pay: 7.85, km: 1.4, mins: 18, customer: 'Élodie P.', instructions: ['6 butter croissants, not almond', 'One traditional baguette', 'Ask for a paper bag, no plastic'] },
  { id: 'M-2418', title: 'USB-C 30 W charger', storeId: 'circuit-bonaventure', dropAddress: '1250 Boul. René-Lévesque O', dropArea: 'Downtown', drop: { x: 214, y: 120 }, budget: 45, pay: 8.4, km: 1.2, mins: 22, customer: 'Daniel K.', instructions: ['GaN charger, 30 W minimum', 'Must have a USB-C port', 'If none under $45, message before buying'] },
  { id: 'M-2419', title: 'Peonies bouquet for an anniversary', storeId: 'atelier-peel', dropAddress: '1001 Rue Ottawa', dropArea: 'Griffintown', drop: { x: 266, y: 244 }, budget: 80, pay: 10.2, km: 2.3, mins: 31, customer: 'Priya S.', instructions: ['Peonies if available, otherwise pink tulips', 'Card: “Happy 5 years — love, P.”', 'Keep upright in the bag'] },
]

export type MissionStatus = 'Searching' | 'To store' | 'Shopping' | 'Delivering' | 'Delivered' | 'Cancelled'
export interface AdminMission {
  id: string
  customer: string
  item: string
  storeId: string
  runner?: string
  status: MissionStatus
  fee: number
  goods: number
  mins: number
  placed: string
  area: string
}

export const ADMIN_MISSIONS: AdminMission[] = [
  { id: 'M-2411', customer: 'Noah B.', item: 'Ibuprofen + lozenges', storeId: 'pharm-griffin', runner: 'Léa Tremblay', status: 'Delivering', fee: 6.99, goods: 18.48, mins: 21, placed: '14:02', area: 'Griffintown' },
  { id: 'M-2412', customer: 'Sarah L.', item: 'Seasonal bouquet', storeId: 'fleur-wellington', runner: 'Amina Diallo', status: 'Shopping', fee: 6.99, goods: 45.0, mins: 24, placed: '14:06', area: 'Griffintown' },
  { id: 'M-2413', customer: 'Olivier M.', item: 'iPhone 17 · 256 GB', storeId: 'electro-cv', runner: 'Karim Haddad', status: 'To store', fee: 12.99, goods: 1279.0, mins: 38, placed: '14:09', area: 'Downtown' },
  { id: 'M-2414', customer: 'Chloé D.', item: 'Parcel pickup', storeId: 'kiosque-bonaventure', status: 'Searching', fee: 8.99, goods: 0, mins: 0, placed: '14:12', area: 'Downtown' },
  { id: 'M-2409', customer: 'Ethan R.', item: 'Grocery basket', storeId: 'marche-griffin', runner: 'Thomas Nguyen', status: 'Delivered', fee: 7.99, goods: 23.6, mins: 26, placed: '13:41', area: 'Griffintown' },
  { id: 'M-2408', customer: 'Maya F.', item: 'Compact umbrella', storeId: 'dep-ottawa', runner: 'Sofia Moreau', status: 'Delivered', fee: 6.99, goods: 14.99, mins: 14, placed: '13:30', area: 'Griffintown' },
  { id: 'M-2407', customer: 'Lucas G.', item: 'USB-C cable · 2 m', storeId: 'circuit-bonaventure', runner: 'Jonah Bélanger', status: 'Delivered', fee: 7.99, goods: 19.99, mins: 29, placed: '13:22', area: 'Downtown' },
  { id: 'M-2406', customer: 'Inès T.', item: 'Pastry box + flowers', storeId: 'griffon', runner: 'Léa Tremblay', status: 'Delivered', fee: 9.99, goods: 69.0, mins: 33, placed: '13:05', area: 'Griffintown' },
  { id: 'M-2405', customer: 'Gabriel P.', item: 'Wireless earbuds', storeId: 'electro-cv', status: 'Cancelled', fee: 0, goods: 0, mins: 0, placed: '12:51', area: 'Downtown' },
  { id: 'M-2404', customer: 'Zoé A.', item: 'Prescription pickup', storeId: 'pharm-peel', runner: 'Sofia Moreau', status: 'Delivered', fee: 8.99, goods: 0, mins: 27, placed: '12:40', area: 'Downtown' },
]

export interface Merchant { storeId: string; orders: number; gmv: number; avgWait: number; partner: boolean }
export const MERCHANTS: Merchant[] = [
  { storeId: 'griffon', orders: 64, gmv: 1184, avgWait: 3.8, partner: true },
  { storeId: 'electro-cv', orders: 41, gmv: 9620, avgWait: 9.4, partner: false },
  { storeId: 'dep-ottawa', orders: 58, gmv: 912, avgWait: 2.6, partner: true },
  { storeId: 'pharm-griffin', orders: 47, gmv: 1033, avgWait: 6.1, partner: true },
  { storeId: 'fleur-wellington', orders: 33, gmv: 1716, avgWait: 6.8, partner: true },
  { storeId: 'circuit-bonaventure', orders: 29, gmv: 1450, avgWait: 7.9, partner: false },
  { storeId: 'marche-griffin', orders: 38, gmv: 952, avgWait: 8.7, partner: false },
  { storeId: 'relais-wellington', orders: 22, gmv: 0, avgWait: 2.9, partner: true },
]

// Missions per hour for the ops chart, 7:00 → 22:00, per range.
export const HOURLY: Record<'today' | '7d' | '30d', number[]> = {
  today: [3, 6, 9, 7, 8, 12, 14, 11, 9, 13, 0, 0, 0, 0, 0, 0],
  '7d': [4, 7, 10, 9, 10, 14, 16, 12, 10, 14, 17, 19, 15, 11, 7, 4],
  '30d': [3, 6, 9, 8, 9, 12, 14, 11, 9, 13, 15, 17, 14, 10, 6, 3],
}

export const KPIS = {
  today: { missions: 92, revenue: 784.6, gmv: 6912, margin: 0.214, avgMins: 27, cancel: 0.031, customers: 74, newCustomers: 19 },
  '7d': { missions: 571, revenue: 4921.3, gmv: 41288, margin: 0.207, avgMins: 28, cancel: 0.036, customers: 402, newCustomers: 131 },
  '30d': { missions: 2104, revenue: 18306.9, gmv: 151740, margin: 0.196, avgMins: 29, cancel: 0.041, customers: 1288, newCustomers: 517 },
}

export const RECENT = [
  { text: 'I need fresh croissants', when: 'Yesterday', store: 'Boulangerie Griffon', total: 22.79 },
  { text: 'Pick up my package', when: 'Tue', store: 'Point Relais Wellington', total: 7.99 },
  { text: 'Get me a USB-C cable, 2 metres', when: 'Last week', store: 'Circuit Tech Bonaventure', total: 30.96 },
]

export const cad = (n: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', currencyDisplay: 'narrowSymbol' }).format(n)
export const round2 = (n: number) => Math.round(n * 100) / 100
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
