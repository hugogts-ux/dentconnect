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
  | 'fashion' | 'sports' | 'beauty' | 'books' | 'liquor' | 'cafe'

export const CATEGORIES: { id: CategoryId; label: string; prompt: string; grid?: boolean }[] = [
  { id: 'fashion', label: 'Fashion', prompt: 'A white Uniqlo shirt, size M, to my office', grid: true },
  { id: 'groceries', label: 'Groceries', prompt: 'Milk, eggs and two avocados', grid: true },
  { id: 'bakery', label: 'Bakery', prompt: 'I need fresh croissants', grid: true },
  { id: 'pharmacy', label: 'Pharmacy', prompt: 'Ibuprofen and throat lozenges', grid: true },
  { id: 'electronics', label: 'Electronics', prompt: 'Get me a USB-C cable, 2 metres', grid: true },
  { id: 'beauty', label: 'Beauty', prompt: 'A Sephora lipstick, nude shade, under $40', grid: true },
  { id: 'flowers', label: 'Flowers', prompt: 'Pick up flowers, something seasonal', grid: true },
  { id: 'anything', label: 'Anything else', prompt: '', grid: true },
  { id: 'convenience', label: 'Convenience', prompt: 'A compact umbrella, it’s pouring' },
  { id: 'sports', label: 'Sport', prompt: 'Nike running shoes, size 10' },
  { id: 'books', label: 'Books', prompt: 'A notebook from Indigo' },
  { id: 'liquor', label: 'Wine & spirits', prompt: 'A bottle of Champagne from the SAQ' },
  { id: 'cafe', label: 'Café', prompt: 'Two oat lattes from Starbucks' },
  { id: 'parcel', label: 'Parcel', prompt: 'Pick up my package' },
]

export const EXAMPLES = [
  'A white Uniqlo shirt, size M, to my office',
  'Get me a USB-C cable',
  'I need fresh croissants',
  'Pick up flowers',
  'Find an iPhone nearby',
  'Pick up my package',
  'Champagne from the SAQ before 7 pm',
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
export const storeName = (id: string) => storeById(id).name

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

export interface Option { storeId: string; price: number; km: number; mins: number; label?: string }
export type SizeKind = 'apparel' | 'waist' | 'shoe'
export const SIZES: Record<SizeKind, string[]> = {
  apparel: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  waist: ['28', '30', '32', '34', '36', '38'],
  shoe: ['7', '8', '9', '10', '11', '12'],
}
export interface Attrs { color?: string; size?: string; qty: number }
export interface MatchedItem {
  id: string
  category: CategoryId
  product: string
  detail: string
  options: Option[]
  custom: boolean
  brand?: string
  attrs: Attrs
  sizeKind?: SizeKind
  photoApproval: boolean
  ageCheck: boolean
  anyStore: boolean // generic item: any shop that carries it will do
}
export interface ParsedRequest { items: MatchedItem[]; budgetCap?: number; deadline?: string; toWork: boolean }

/* ---------- Destinations ---------- */

export interface Dest { id: 'home' | 'work'; label: string; address: string; area: string; pos: Point; handoff: string }
export const DESTS: Dest[] = [
  { id: 'home', label: 'Home', address: HOME_ADDRESS, area: 'Griffintown', pos: HOME, handoff: 'Buzz 1204 · concierge if absent' },
  { id: 'work', label: 'Work', address: '1250 Boul. René-Lévesque O, 14th floor', area: 'Downtown', pos: { x: 246, y: 112 }, handoff: 'Reception desk · ask for Alex' },
]
export const kmBetween = (a: Point, b: Point) => Math.max(0.2, Math.round((Math.hypot(a.x - b.x, a.y - b.y) / 80 + 0.15) * 10) / 10)

/* ---------- Words ---------- */

const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
// Word match that works for accented French too (input is normalised first).
const hasWord = (text: string, w: string) => new RegExp(`(^|[^a-z0-9])${norm(w).replace(/[.*+?^${}()|[\]\\&]/g, '\\$&')}($|[^a-z0-9])`).test(text)
// Whole words only, plural allowed: "livre" must not match "livrer".
const hasAny = (text: string, ws: string[]) => ws.some(w => hasWord(text, w) || hasWord(text, w + 's') || hasWord(text, w + 'es'))

const COLORS: [string, string[]][] = [
  ['white', ['white', 'blanc', 'blanche']], ['black', ['black', 'noir', 'noire']], ['navy', ['navy', 'marine']],
  ['blue', ['blue', 'bleu', 'bleue']], ['grey', ['grey', 'gray', 'gris', 'grise']], ['beige', ['beige']], ['red', ['red', 'rouge']],
  ['green', ['green', 'vert', 'verte']], ['pink', ['pink']], ['nude', ['nude']], ['brown', ['brown', 'marron', 'brun', 'brune']],
]
export const COLOR_HEX: Record<string, string> = { white: '#ffffff', black: '#1b1b1d', navy: '#1f2d4d', blue: '#4a78c2', grey: '#9a9a9e', beige: '#d9c7a7', red: '#c23a2b', green: '#4f7a4a', pink: '#e9a3b8', brown: '#7a5638', nude: '#d8a98f' }

/* ---------- Brands: any store that sells it ---------- */

interface ItemType { id: string; keys: string[]; label: string; base: number; category: CategoryId; size?: SizeKind; approval?: boolean }
const ITEM_TYPES: ItemType[] = [
  { id: 'tshirt', keys: ['t-shirt', 'tshirt', 'tee'], label: 'Crew-neck T-shirt', base: 19.9, category: 'fashion', size: 'apparel', approval: true },
  { id: 'shirt', keys: ['shirt', 'chemise', 'oxford', 'blouse'], label: 'Oxford shirt', base: 49.9, category: 'fashion', size: 'apparel', approval: true },
  { id: 'jeans', keys: ['jeans', 'jean', 'denim'], label: 'Slim-fit jeans', base: 59.9, category: 'fashion', size: 'waist', approval: true },
  { id: 'hoodie', keys: ['hoodie', 'sweatshirt', 'sweater', 'pull'], label: 'Hoodie', base: 49.9, category: 'fashion', size: 'apparel', approval: true },
  { id: 'jacket', keys: ['jacket', 'veste', 'coat', 'manteau', 'blouson'], label: 'Light jacket', base: 99.9, category: 'fashion', size: 'apparel', approval: true },
  { id: 'dress', keys: ['dress', 'robe'], label: 'Midi dress', base: 69.9, category: 'fashion', size: 'apparel', approval: true },
  { id: 'tie', keys: ['tie', 'cravate'], label: 'Silk tie', base: 39.9, category: 'fashion', approval: true },
  { id: 'socks', keys: ['socks', 'sock', 'chaussettes'], label: 'Socks · 3-pack', base: 14.9, category: 'fashion' },
  { id: 'leggings', keys: ['leggings', 'legging'], label: 'High-rise leggings', base: 98, category: 'sports', size: 'apparel', approval: true },
  { id: 'sneakers', keys: ['sneakers', 'sneaker', 'shoes', 'chaussures', 'baskets', 'running shoes'], label: 'Running sneakers', base: 139.99, category: 'sports', size: 'shoe', approval: true },
  { id: 'lipstick', keys: ['lipstick', 'rouge a levres', 'mascara', 'makeup', 'maquillage', 'foundation', 'fond de teint'], label: 'Lipstick', base: 32, category: 'beauty', approval: true },
  { id: 'perfume', keys: ['perfume', 'parfum', 'fragrance', 'cologne'], label: 'Eau de parfum · 50 ml', base: 128, category: 'beauty' },
  { id: 'skincare', keys: ['moisturizer', 'moisturiser', 'serum', 'sunscreen', 'creme hydratante', 'skincare'], label: 'Daily moisturizer', base: 45, category: 'beauty' },
  { id: 'book', keys: ['book', 'livre', 'novel', 'roman', 'notebook', 'carnet'], label: 'Book · title as named', base: 24.99, category: 'books' },
  { id: 'champagne', keys: ['champagne', 'bubbly', 'prosecco'], label: 'Bottle of Champagne', base: 64.75, category: 'liquor' },
  { id: 'wine', keys: ['wine', 'vin', 'red wine', 'white wine'], label: 'Bottle of wine', base: 21.95, category: 'liquor' },
  { id: 'coffee', keys: ['latte', 'coffee', 'cafe', 'cappuccino', 'espresso', 'americano'], label: 'Oat latte · large', base: 6.45, category: 'cafe' },
  { id: 'airpods', keys: ['airpods', 'earbuds', 'ecouteurs'], label: 'AirPods Pro', base: 329, category: 'electronics' },
  { id: 'iphone', keys: ['iphone'], label: 'iPhone 17 · 256 GB', base: 1279, category: 'electronics' },
  { id: 'cable', keys: ['usb-c', 'usb c', 'cable', 'charger', 'chargeur'], label: 'USB-C charge cable · 2 m', base: 25, category: 'electronics' },
]
const itemType = (id: string) => ITEM_TYPES.find(t => t.id === id)!

interface Brand { id: string; name: string; keys: string[]; stores: string[]; factor: number; sells: string[]; fallback: string; age?: boolean }
const BRANDS: Brand[] = [
  { id: 'uniqlo', name: 'Uniqlo', keys: ['uniqlo'], stores: ['uniqlo'], factor: 1, sells: ['tshirt', 'shirt', 'jeans', 'hoodie', 'jacket', 'dress', 'socks'], fallback: 'shirt' },
  { id: 'zara', name: 'Zara', keys: ['zara'], stores: ['zara'], factor: 1.2, sells: ['tshirt', 'shirt', 'jeans', 'hoodie', 'jacket', 'dress'], fallback: 'shirt' },
  { id: 'hm', name: 'H&M', keys: ['h&m', 'h et m', 'h and m', 'hm'], stores: ['hm'], factor: 0.7, sells: ['tshirt', 'shirt', 'jeans', 'hoodie', 'jacket', 'dress', 'socks'], fallback: 'tshirt' },
  { id: 'simons', name: 'Simons', keys: ['simons'], stores: ['simons'], factor: 1.4, sells: ['tshirt', 'shirt', 'jeans', 'hoodie', 'jacket', 'dress', 'tie', 'perfume'], fallback: 'shirt' },
  { id: 'aritzia', name: 'Aritzia', keys: ['aritzia'], stores: ['aritzia'], factor: 1.6, sells: ['tshirt', 'dress', 'jacket', 'hoodie'], fallback: 'dress' },
  { id: 'lululemon', name: 'Lululemon', keys: ['lululemon', 'lulu'], stores: ['lululemon'], factor: 1, sells: ['leggings', 'hoodie', 'tshirt'], fallback: 'leggings' },
  { id: 'nike', name: 'Nike', keys: ['nike'], stores: ['nike', 'sports-experts'], factor: 1.05, sells: ['sneakers', 'hoodie', 'tshirt', 'socks'], fallback: 'sneakers' },
  { id: 'adidas', name: 'Adidas', keys: ['adidas'], stores: ['sports-experts'], factor: 1, sells: ['sneakers', 'hoodie', 'tshirt'], fallback: 'sneakers' },
  { id: 'apple', name: 'Apple', keys: ['apple store', 'apple'], stores: ['apple', 'bestbuy', 'electro-cv'], factor: 1, sells: ['iphone', 'airpods', 'cable'], fallback: 'airpods' },
  { id: 'sephora', name: 'Sephora', keys: ['sephora'], stores: ['sephora'], factor: 1, sells: ['lipstick', 'perfume', 'skincare'], fallback: 'lipstick' },
  { id: 'indigo', name: 'Indigo', keys: ['indigo'], stores: ['indigo'], factor: 1, sells: ['book'], fallback: 'book' },
  { id: 'saq', name: 'SAQ', keys: ['saq'], stores: ['saq-griffintown', 'saq-downtown'], factor: 1, sells: ['wine', 'champagne'], fallback: 'wine', age: true },
  { id: 'starbucks', name: 'Starbucks', keys: ['starbucks'], stores: ['starbucks'], factor: 1, sells: ['coffee'], fallback: 'coffee' },
  { id: 'tims', name: 'Tim Hortons', keys: ['tim hortons', 'tims', 'timmies'], stores: ['tims'], factor: 0.6, sells: ['coffee'], fallback: 'coffee' },
  { id: 'bestbuy', name: 'Best Buy', keys: ['best buy', 'bestbuy'], stores: ['bestbuy'], factor: 1, sells: ['airpods', 'iphone', 'cable'], fallback: 'cable' },
]
export const BRAND_NAMES = BRANDS.filter(b => !['adidas', 'tims', 'bestbuy'].includes(b.id)).map(b => b.name)

// Retail locations used for brand requests. Brand names identify where a runner shops; no affiliation is implied.
const B = (id: string, name: string, category: CategoryId, address: string, area: Store['area'], x: number, y: number, hours = 'Open until 9 pm'): Store =>
  ({ id, name, category, address, area, km: kmBetween({ x, y }, HOME), rating: 4.6, pos: { x, y }, hours })
STORES.push(
  B('uniqlo', 'Uniqlo · Sainte-Catherine', 'fashion', 'Rue Sainte-Catherine O', 'Downtown', 246, 62),
  B('zara', 'Zara · Sainte-Catherine', 'fashion', 'Rue Sainte-Catherine O', 'Downtown', 300, 64),
  B('hm', 'H&M · Sainte-Catherine', 'fashion', 'Rue Sainte-Catherine O', 'Downtown', 186, 64),
  B('simons', 'Simons', 'fashion', 'Rue Sainte-Catherine O', 'Downtown', 224, 60),
  B('aritzia', 'Aritzia', 'fashion', 'Rue Sainte-Catherine O', 'Downtown', 274, 62),
  B('lululemon', 'Lululemon', 'sports', 'Rue Sainte-Catherine O', 'Downtown', 318, 62),
  B('nike', 'Nike · Sainte-Catherine', 'sports', 'Rue Sainte-Catherine O', 'Downtown', 154, 64),
  B('sports-experts', 'Sports Experts', 'sports', 'Rue Sainte-Catherine O', 'Downtown', 344, 74),
  B('apple', 'Apple · Sainte-Catherine', 'electronics', 'Rue Sainte-Catherine O', 'Downtown', 262, 76),
  B('bestbuy', 'Best Buy · Downtown', 'electronics', 'Rue Sainte-Catherine O', 'Downtown', 206, 76),
  B('sephora', 'Sephora · Sainte-Catherine', 'beauty', 'Rue Sainte-Catherine O', 'Downtown', 290, 74),
  B('indigo', 'Indigo · Downtown', 'books', 'Rue Sainte-Catherine O', 'Downtown', 230, 76),
  B('saq-griffintown', 'SAQ · Griffintown', 'liquor', 'Rue Notre-Dame O', 'Griffintown', 182, 176, 'Open until 9 pm'),
  B('saq-downtown', 'SAQ · Downtown', 'liquor', 'Rue Peel', 'Downtown', 210, 92, 'Open until 8 pm'),
  B('starbucks', 'Starbucks · René-Lévesque', 'cafe', 'Boul. René-Lévesque O', 'Downtown', 230, 108, 'Open until 7 pm'),
  B('tims', 'Tim Hortons · Peel', 'cafe', 'Rue Peel', 'Downtown', 210, 132, 'Open 24 h'),
)

// Shops that carry a generic item when no brand is named.
const GENERIC_CARRIERS: Partial<Record<CategoryId, string[]>> = {
  fashion: ['uniqlo', 'hm', 'simons'], sports: ['sports-experts', 'nike', 'lululemon'], beauty: ['sephora', 'pharm-peel'],
  books: ['indigo'], liquor: ['saq-griffintown', 'saq-downtown'], cafe: ['starbucks', 'tims'],
}

const etaFor = (km: number, shopMins: number) => Math.round(9 + km * 5 + shopMins)
const price = (n: number) => (n >= 100 ? Math.round(n) - 0.01 : Math.round(n * 10) / 10)

function extractAttrs(raw: string, t: string): Attrs {
  const color = COLORS.find(([, ws]) => ws.some(w => hasWord(t, w)))?.[0]
  let size: string | undefined
  const sm = t.match(/(?:size|taille|sz|pointure)\s*:?\s*([a-z0-9.]{1,4})/)
  if (sm) size = sm[1].toUpperCase()
  else {
    const tok = raw.match(/(?:^|[\s,(])(XXS|XS|XXL|XL|S|M|L)(?=$|[\s,).])/)
    if (tok) size = tok[1]
    else if (/(^|\s)(xs|xl|xxl)(\s|$|,)/.test(t)) size = t.match(/(^|\s)(xs|xl|xxl)(\s|$|,)/)![2].toUpperCase()
  }
  const words: Record<string, number> = { two: 2, deux: 2, three: 3, trois: 3, four: 4, quatre: 4, six: 6 }
  let qty = 1
  const qm = t.match(/(?:^|\s)(\d{1,2})\s*(?:x\s+)?([a-z]+)/)
  if (qm && !/^(m|metres?|metre|meters?|gb|go|ml|kg|km|h|pm|am|min|mins|minutes|l)$/.test(qm[2]) && !/(size|taille|avant|before|by|under|max|moins)\s*$/.test(t.slice(0, qm.index! + 1))) qty = +qm[1]
  const xm = t.match(/[x×]\s?(\d{1,2})(?:\s|$)/)
  if (xm) qty = +xm[1]
  const wm = Object.keys(words).find(w => hasWord(t, w))
  if (wm) qty = words[wm]
  return { color, size, qty: Math.min(12, Math.max(1, qty)) }
}

function brandItem(brand: Brand | undefined, type: ItemType, attrs: Attrs, id: string, dest: Point): MatchedItem {
  const carriers = brand ? brand.stores : GENERIC_CARRIERS[type.category] ?? ['dep-ottawa']
  const options = carriers.map(storeId => {
    const s = storeById(storeId)
    const owner = BRANDS.find(b => b.stores[0] === storeId) ?? brand
    const factor = brand ? brand.factor : owner?.factor ?? 1
    const unit = price(type.base * factor)
    const km = kmBetween(s.pos, dest)
    const label = `${brand ? brand.name : owner?.name ?? s.name.split(' ·')[0]} ${type.label.toLowerCase()}`
    return { storeId, price: Math.round(unit * attrs.qty * 100) / 100, km, mins: etaFor(km, type.category === 'cafe' ? 4 : 8), label }
  })
  const keepCase = /^(Oxford|AirPods|iPhone|USB-C|Eau)/.test(type.label)
  const label = brand || attrs.color ? (keepCase ? type.label : type.label.charAt(0).toLowerCase() + type.label.slice(1)) : type.label
  const product = [brand?.name, attrs.color, label].filter(Boolean).join(' ') + (attrs.qty > 1 ? ` × ${attrs.qty}` : '')
  const detail = brand
    ? brand.stores.length > 1 ? `Any ${brand.name} seller nearby: ${brand.stores.map(x => storeById(x).name.split(' ·')[0]).join(', ')}` : `Runner goes to the nearest ${brand.name}`
    : `Any shop that carries it: ${carriers.map(x => storeById(x).name.split(' ·')[0]).join(', ')}`
  return {
    id, category: type.category, product: capitalize(product), detail, options, custom: false, brand: brand?.name, attrs,
    sizeKind: type.size, photoApproval: !!type.approval, ageCheck: !!brand?.age || type.category === 'liquor', anyStore: !brand,
  }
}

export function analyze(text: string, dest: Point = HOME): ParsedRequest {
  const raw = text.trim()
  const t = norm(raw)
  const budgetM = t.match(/(?:under|below|max(?:imum)?|moins de|budget(?: de)?|less than)\s*\$?\s*(\d{1,5})/) ?? t.match(/\$\s?(\d{1,5})\s*(?:max|budget)/)
  const dl = t.match(/(?:before|by|avant|pour|d'ici)\s*(\d{1,2})(?:(?:h|:)(\d{2})?|\s*(am|pm))/)
  let deadline: string | undefined
  if (dl) {
    let h = +dl[1]
    if (dl[3] === 'pm' && h < 12) h += 12
    deadline = `${String(h).padStart(2, '0')}:${dl[2] ?? '00'}`
  }
  const toWork = hasAny(t, ['work', 'office', 'bureau', 'travail', 'job', 'meeting', 'reunion'])

  // Split into stops on "and" / "et" / "+" / ";" only: commas usually carry details ("…shirt, size M").
  const SPLIT = /\s+and\s+|\s*\+\s*|\s+et\s+|\s*;\s*/i
  const parts = t.split(SPLIT).filter(p => p.trim().length > 1)
  const items: MatchedItem[] = []
  const seen = new Set<string>()
  const rawParts = raw.split(SPLIT)
  ;(parts.length ? parts : [t]).forEach((part, pi) => {
    const rawPart = rawParts[pi] ?? raw
    const attrs = extractAttrs(rawPart, part)
    const brand = BRANDS.find(b => b.keys.some(k => hasWord(part, k)))
    const type = ITEM_TYPES.find(it => hasAny(part, it.keys))
    if (brand) {
      const tp = type && brand.sells.includes(type.id) ? type : itemType(brand.fallback)
      const key = brand.id + tp.id
      if (!seen.has(key)) { seen.add(key); items.push(brandItem(brand, tp, attrs, `i${items.length}`, dest)) }
      return
    }
    const entry = CATALOG.find(c => c.keys.some(k => (k.length <= 4 ? hasAny(part, [k]) : part.includes(k))))
    if (entry && !seen.has(entry.product)) {
      seen.add(entry.product)
      const options = Object.entries(entry.prices).map(([storeId, p]) => {
        const s = storeById(storeId)
        const km = kmBetween(s.pos, dest)
        return { storeId, price: Math.round(p * attrs.qty * 100) / 100, km, mins: etaFor(km, entry.shopMins) }
      })
      items.push({ id: `i${items.length}`, category: entry.category, product: entry.product + (attrs.qty > 1 && !entry.product.includes('×') ? ` × ${attrs.qty}` : ''), detail: entry.detail, options, custom: false, attrs, photoApproval: entry.category === 'flowers', ageCheck: false, anyStore: false })
      return
    }
    if (type && GENERIC_CARRIERS[type.category] && !seen.has(type.id)) {
      seen.add(type.id)
      items.push(brandItem(undefined, type, attrs, `i${items.length}`, dest))
    }
  })

  if (items.length === 0) {
    // Unknown request: RUN still takes it. The runner locates it, then confirms item and price before buying.
    const options = ['simons', 'dep-ottawa', 'marche-griffin'].map(id => {
      const s = storeById(id)
      const km = kmBetween(s.pos, dest)
      return { storeId: id, price: id === 'simons' ? 45 : 25, km, mins: etaFor(km, 12), label: 'Runner locates it' }
    })
    items.push({
      id: 'i0', category: 'anything', product: capitalize(raw) || 'Custom request', detail: 'We’ll find a shop that has it. Your runner sends a photo and price before buying.',
      options, custom: true, attrs: extractAttrs(raw, t), photoApproval: true, ageCheck: false, anyStore: true,
    })
  }
  return { items: items.slice(0, 3), budgetCap: budgetM ? +budgetM[1] : undefined, deadline, toWork }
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
  priorityFee: number
  total: number
  mins: number
  runnerPay: number
  stops: number
}

export const PRIORITY_FEE = 3.99

export function quote(items: { option: Option; category: CategoryId }[], opts: { priority?: boolean } = {}): Quote {
  const subtotal = items.reduce((s, i) => s + i.option.price, 0)
  const maxKm = Math.max(...items.map(i => i.option.km))
  const stops = items.length
  const highValue = subtotal > 400
  let raw = 6.99 + Math.max(0, maxKm - 0.8) * 1.6 + (stops - 1) * 2.5 + (highValue ? 2 : 0)
  raw = Math.min(12.99, Math.max(6.99, raw))
  const fee = Math.max(6.99, Math.round(raw) - 0.01)
  const priorityFee = opts.priority ? PRIORITY_FEE : 0
  // Québec sales tax on taxable goods: GST 5% + QST 9.975%. Basic groceries, bakery and prescriptions are zero-rated.
  const taxable = items.reduce((s, i) => s + (['bakery', 'groceries', 'parcel'].includes(i.category) || i.option.price === 0 ? 0 : i.option.price), 0)
  const taxes = round2(taxable * 0.14975)
  const base = Math.max(...items.map(i => i.option.mins)) + (stops - 1) * 7
  const mins = opts.priority ? Math.max(12, Math.round(base * 0.72)) : base
  const runnerPay = round2(fee * 0.72 + 1.5 * (stops - 1) + priorityFee * 0.75)
  return { subtotal: round2(subtotal), taxes, fee, priorityFee, total: round2(subtotal + taxes + fee + priorityFee), mins, runnerPay, stops }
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
  { id: 'M-2416', title: 'Uniqlo white Oxford shirt · size M', storeId: 'uniqlo', dropAddress: '1000 Rue Sherbrooke O, 9th floor', dropArea: 'Downtown', drop: { x: 300, y: 30 }, budget: 60, pay: 9.1, km: 1.1, mins: 21, customer: 'Mathieu L.', instructions: ['Oxford shirt, white, regular fit, size M', 'Send a photo of the label before paying', 'Hand it to reception: meeting at 14:00'] },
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
  { storeId: 'uniqlo', orders: 57, gmv: 2851, avgWait: 9.8, partner: false },
  { storeId: 'saq-downtown', orders: 49, gmv: 2210, avgWait: 5.2, partner: false },
  { storeId: 'sephora', orders: 31, gmv: 1340, avgWait: 8.1, partner: false },
  { storeId: 'apple', orders: 22, gmv: 9870, avgWait: 14.6, partner: false },
]

// Demand signals (7 days, prototype data): what people ask for, by brand and outside the catalogue.
export const BRAND_DEMAND: [string, number][] = [['Uniqlo', 46], ['Apple', 38], ['SAQ', 34], ['Sephora', 27], ['Lululemon', 21], ['Zara', 17], ['Starbucks', 15]]
export const UNMATCHED_SAMPLES = ['Cat litter, 10 kg', 'Kids’ rain boots, size 11', 'Pokémon booster packs', 'A vintage brass lamp', 'Replacement Dyson filter']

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
