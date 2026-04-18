import Link from 'next/link'
import Image from 'next/image'
import { Logo } from '@/components/ui/logo'
import { Button } from '@/components/ui/button'
import { AppMockup } from '@/components/landing/AppMockup'
import { AvatarIllustration } from '@/components/landing/AvatarIllustration'
import {
  ArrowRight, CheckCircle2, Building2, UserRound,
  Star, Zap, Mail, MapPin, Clock, Shield,
} from 'lucide-react'

// Photos Unsplash sélectionnées manuellement — dentaire/médical HD
const PHOTOS = {
  cabinetModerne:  'https://images.unsplash.com/photo-1629909615957-be38d48fbbe4?w=800&q=85&fit=crop',
  dentisteAtWork:  'https://images.unsplash.com/photo-1588776814546-1ffbb172d4a3?w=800&q=85&fit=crop',
  equipement:      'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=800&q=85&fit=crop',
  cabinetReception:'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=85&fit=crop',
  docteurF:        'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&q=80&fit=crop&crop=face',
  docteurM:        'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&q=80&fit=crop&crop=face',
  docteurF2:       'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&q=80&fit=crop&crop=face',
}

const STATS = [
  { valeur: '42 000+', label: 'Dentistes référencés' },
  { valeur: '18 000',  label: 'Cabinets en France' },
  { valeur: '< 48h',   label: 'Pour trouver un remplaçant' },
  { valeur: 'DOM-TOM', label: 'Couverture nationale' },
]

const ETAPES = [
  { num: '01', titre: 'Publiez votre annonce', desc: 'En 2 minutes : dates, spécialité, rétrocession. Visible immédiatement par tous les remplaçants disponibles.', icon: '📋' },
  { num: '02', titre: 'Recevez des candidatures', desc: 'Les remplaçants compatibles avec votre annonce postulent directement. Vous êtes notifié en temps réel.', icon: '🔔' },
  { num: '03', titre: 'Confirmez et c\'est réglé', desc: 'Consultez les profils vérifiés RPPS, échangez via la messagerie, confirmez. Tout est tracé.', icon: '✅' },
]

const TEMOIGNAGES = [
  {
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=120&h=120&fit=crop&crop=face&q=80',
    nom: 'Dr. Sophie Martin',
    role: 'Cabinet dentaire — Lyon',
    texte: 'En 3 ans, je cherchais mes remplaçants sur Facebook. Avec DentConnect j\'ai trouvé quelqu\'un en 6 heures. Incroyable.',
    stars: 5,
  },
  {
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=120&h=120&fit=crop&crop=face&q=80',
    nom: 'Dr. Thomas Dubois',
    role: 'Remplaçant — Paris',
    texte: 'La carte interactive est géniale. Je vois toutes les annonces près de chez moi et je postule en un clic. Les cabinets viennent à moi.',
    stars: 5,
  },
  {
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=120&h=120&fit=crop&crop=face&q=80',
    nom: 'Dr. Claire Petit',
    role: 'Cabinet dentaire — Bordeaux',
    texte: '49€/mois c\'est rien comparé aux honoraires perdus quand le cabinet est fermé. J\'ai rentabilisé en une seule journée de remplacement.',
    stars: 5,
  },
]

const AVANTAGES_CABINET = [
  'Accès illimité à 42 000+ profils remplaçants',
  'Alertes sur les nouvelles disponibilités',
  'Messagerie intégrée sécurisée',
  'Publications d\'annonces illimitées',
  'Données RPPS vérifiées',
]

const AVANTAGES_REMPLACANT = [
  'Profil visible par tous les cabinets de France',
  'Carte interactive des annonces disponibles',
  'Alertes personnalisées selon votre zone',
  '100% gratuit, sans commission',
  'DOM-TOM inclus',
]

const FEATURES = [
  { icon: MapPin,  titre: 'Carte interactive',     desc: 'Visualisez toutes les annonces sur une carte de France. Filtrez par type, ville, dates.' },
  { icon: Clock,   titre: 'Réponse < 48h',         desc: 'Les cabinets reçoivent des candidatures en quelques heures grâce aux alertes en temps réel.' },
  { icon: Shield,  titre: 'Profils vérifiés RPPS',  desc: 'Chaque dentiste est identifié via son numéro RPPS. Zéro risque d\'usurpation.' },
  { icon: Zap,     titre: 'Mise en relation directe', desc: 'Messagerie intégrée. Pas de téléphone, pas d\'email. Tout est centralisé.' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo size="sm" />
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-500">
            <a href="#comment-ca-marche" className="hover:text-gray-900 transition-colors">Comment ça marche</a>
            <a href="#tarifs" className="hover:text-gray-900 transition-colors">Tarifs</a>
            <a href="#temoignages" className="hover:text-gray-900 transition-colors">Témoignages</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-sm font-medium text-gray-600">Connexion</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl text-sm font-semibold gap-1.5 shadow-sm shadow-blue-200">
                S'inscrire gratuitement <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 text-white pt-16 pb-32">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
        {/* Grille décorative */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Texte */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm text-blue-100 border border-white/10">
                <Zap className="w-3.5 h-3.5 text-yellow-300" />
                La marketplace N°1 du remplacement dentaire
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                Trouvez un remplaçant dentaire
                <span className="block text-blue-300 mt-1">en moins de 48h</span>
              </h1>
              <p className="text-xl text-blue-200 leading-relaxed">
                Fini les groupes Facebook désorganisés. DentConnect connecte cabinets et dentistes remplaçants partout en France — DOM-TOM inclus.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/register">
                  <Button className="bg-white text-blue-700 hover:bg-blue-50 rounded-xl h-12 px-6 font-semibold text-sm gap-2 w-full sm:w-auto shadow-lg shadow-blue-900/30">
                    <Building2 className="w-4 h-4" />
                    Je suis un cabinet
                    <span className="text-blue-400 font-normal text-xs">14j gratuits</span>
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/15 rounded-xl h-12 px-6 font-semibold text-sm gap-2 w-full sm:w-auto">
                    <UserRound className="w-4 h-4" />
                    Je suis remplaçant
                    <span className="text-blue-300 font-normal text-xs">Gratuit</span>
                  </Button>
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blue-200">
                {['Sans engagement', 'Données RPPS vérifiées', 'RGPD conforme'].map(t => (
                  <div key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />{t}
                  </div>
                ))}
              </div>
            </div>

            {/* Mockup app */}
            <div className="hidden lg:block relative">
              <AppMockup />
            </div>
          </div>
        </div>

        {/* Vague */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0 80L1440 80L1440 20C1200 70 960 80 720 70C480 60 240 20 0 40L0 80Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* STATS */}
      <section className="py-16 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(s => (
            <div key={s.label} className="text-center p-6 rounded-2xl bg-gradient-to-br from-gray-50 to-blue-50/50 hover:from-blue-50 hover:to-blue-100/50 transition-all border border-gray-100">
              <div className="text-3xl font-bold text-blue-600 mb-1">{s.valeur}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-8 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(f => {
            const Icon = f.icon
            return (
              <div key={f.titre} className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-sm transition-all">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm mb-1">{f.titre}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section id="comment-ca-marche" className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Simple et rapide</span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">De l'annonce au remplacement confirmé</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">Tout se passe sur DentConnect — pas besoin de téléphone ni d'email.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
            {/* Photo dentiste au travail */}
            <div className="relative rounded-3xl overflow-hidden shadow-xl order-2 lg:order-1">
              <Image
                src={PHOTOS.dentisteAtWork}
                alt="Dentiste en consultation"
                width={600}
                height={450}
                className="object-cover w-full h-72 lg:h-96"
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/40 to-transparent" />
              {/* Badge flottant */}
              <div className="absolute bottom-5 left-5 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3">
                <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Remplacement confirmé</p>
                  <p className="text-xs text-gray-400">Dr. Dubois — du 1er au 31 juillet</p>
                </div>
              </div>
            </div>

            {/* Étapes */}
            <div className="space-y-6 order-1 lg:order-2">
              {ETAPES.map((e) => (
                <div key={e.num} className="flex gap-4 items-start">
                  <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 shadow-sm shadow-blue-200 text-sm">
                    {e.num}
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-100 p-4 flex-1 hover:border-blue-200 hover:shadow-sm transition-all">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{e.icon}</span>
                      <h3 className="font-bold text-gray-900">{e.titre}</h3>
                    </div>
                    <p className="text-gray-500 text-sm leading-relaxed">{e.desc}</p>
                  </div>
                </div>
              ))}
              <Link href="/register">
                <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl h-11 gap-2 font-semibold w-full mt-4 shadow-sm shadow-blue-200">
                  Commencer maintenant — c'est gratuit <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GALERIE CONFIANCE */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-center text-sm text-gray-400 mb-6 font-medium uppercase tracking-wider">
            Des cabinets modernes partout en France
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div className="relative rounded-2xl overflow-hidden aspect-video">
              <Image src={PHOTOS.cabinetModerne} alt="Cabinet dentaire moderne" fill className="object-cover" />
              <div className="absolute inset-0 bg-blue-900/10 hover:bg-transparent transition-colors" />
            </div>
            <div className="relative rounded-2xl overflow-hidden aspect-video">
              <Image src={PHOTOS.equipement} alt="Équipement dentaire" fill className="object-cover" />
              <div className="absolute inset-0 bg-blue-900/10 hover:bg-transparent transition-colors" />
            </div>
            <div className="relative rounded-2xl overflow-hidden aspect-video">
              <Image src={PHOTOS.cabinetReception} alt="Accueil cabinet" fill className="object-cover" />
              <div className="absolute inset-0 bg-blue-900/10 hover:bg-transparent transition-colors" />
            </div>
          </div>
        </div>
      </section>

      {/* POUR QUI */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Pour tout le monde</span>
          <h2 className="text-3xl font-bold text-gray-900 mt-2">Une solution pour chaque profil</h2>
        </div>
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Cabinet */}
          <div className="rounded-3xl text-white relative overflow-hidden">
            {/* Photo de fond */}
            <div className="absolute inset-0">
              <Image src={PHOTOS.cabinetModerne} alt="Cabinet moderne" fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-br from-blue-700/90 to-blue-900/95" />
            </div>
            <div className="relative p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Pour les cabinets</h3>
                  <p className="text-blue-200 text-sm">Ne fermez plus jamais faute de remplaçant</p>
                </div>
              </div>
              <ul className="space-y-2.5 mb-8">
                {AVANTAGES_CABINET.map(a => (
                  <li key={a} className="flex items-center gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />{a}
                  </li>
                ))}
              </ul>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-5 border border-white/10">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">49€</span>
                  <span className="text-blue-200">/mois</span>
                </div>
                <p className="text-blue-200 text-sm mt-1">14 jours gratuits · Résiliable à tout moment</p>
              </div>
              <Link href="/register">
                <Button className="bg-white text-blue-600 hover:bg-blue-50 rounded-xl w-full h-11 font-semibold gap-2">
                  Essayer 14 jours gratuitement <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Remplaçant */}
          <div className="bg-white border-2 border-gray-100 rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-green-50 rounded-full" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-green-50/50 rounded-full" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                  <UserRound className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Pour les remplaçants</h3>
                  <p className="text-gray-400 text-sm">Les missions viennent à vous</p>
                </div>
              </div>
              <ul className="space-y-2.5 mb-8">
                {AVANTAGES_REMPLACANT.map(a => (
                  <li key={a} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />{a}
                  </li>
                ))}
              </ul>
              <div className="bg-green-50 rounded-2xl p-4 mb-5 border border-green-100">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-gray-900">Gratuit</span>
                  <span className="text-gray-400"> pour toujours</span>
                </div>
                <p className="text-gray-400 text-sm mt-1">0% de commission sur vos honoraires</p>
              </div>
              <Link href="/register">
                <Button className="bg-green-600 hover:bg-green-700 text-white rounded-xl w-full h-11 font-semibold gap-2">
                  Créer mon profil gratuitement <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TEMOIGNAGES */}
      <section id="temoignages" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Ils nous font confiance</span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">Ce que disent nos utilisateurs</h2>
            <div className="flex items-center justify-center gap-1 mt-3">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />)}
              <span className="text-gray-500 text-sm ml-2">4.9/5 · +200 avis</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {TEMOIGNAGES.map(t => (
              <div key={t.nom} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border border-gray-100">
                <div className="text-blue-100 text-5xl font-serif leading-none mb-3">"</div>
                <p className="text-gray-700 leading-relaxed mb-6 text-sm -mt-4">{t.texte}</p>
                <div className="flex items-center gap-3 pt-4 border-t border-gray-50">
                  <Image
                    src={t.photo}
                    alt={t.nom}
                    width={44}
                    height={44}
                    className="rounded-full object-cover ring-2 ring-blue-100"
                  />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.nom}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                  <div className="ml-auto flex">
                    {[...Array(t.stars)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TARIFS */}
      <section id="tarifs" className="py-20 max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Tarifs</span>
          <h2 className="text-3xl font-bold text-gray-900 mt-2">Simple et transparent</h2>
          <p className="text-gray-500 mt-2">Aucun frais caché. Résiliable à tout moment.</p>
        </div>
        <div className="grid lg:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="bg-white border-2 border-blue-500 rounded-2xl p-8 relative shadow-lg shadow-blue-100">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-4 py-1.5 rounded-full">
              ⭐ Le plus populaire
            </div>
            <Building2 className="w-8 h-8 text-blue-600 mb-4" />
            <h3 className="text-xl font-bold text-gray-900">Cabinet</h3>
            <div className="my-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-gray-900">49€</span>
              <span className="text-gray-400">/mois</span>
            </div>
            <p className="text-sm text-gray-500 mb-6">14 jours d'essai gratuit · Sans engagement</p>
            <ul className="space-y-2.5 mb-8">
              {AVANTAGES_CABINET.map(a => (
                <li key={a} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />{a}
                </li>
              ))}
            </ul>
            <Link href="/register">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl h-11 font-semibold shadow-sm shadow-blue-200">
                Commencer l'essai gratuit
              </Button>
            </Link>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-8">
            <UserRound className="w-8 h-8 text-green-600 mb-4" />
            <h3 className="text-xl font-bold text-gray-900">Remplaçant</h3>
            <div className="my-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-gray-900">0€</span>
              <span className="text-gray-400"> pour toujours</span>
            </div>
            <p className="text-sm text-gray-500 mb-6">Accès complet · Aucune commission</p>
            <ul className="space-y-2.5 mb-8">
              {AVANTAGES_REMPLACANT.map(a => (
                <li key={a} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />{a}
                </li>
              ))}
            </ul>
            <Link href="/register">
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl h-11 font-semibold">
                Créer mon profil gratuitement
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-24 bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div className="relative max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm text-blue-200 mb-4">
            <Zap className="w-4 h-4 text-yellow-300" />
            Lancement beta — accès prioritaire disponible
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold leading-tight">
            Prêt à simplifier<br />vos remplacements ?
          </h2>
          <p className="text-xl text-blue-200 max-w-2xl mx-auto">
            Rejoignez les premiers cabinets et remplaçants sur DentConnect. 14 jours gratuits, sans carte bancaire.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link href="/register">
              <Button className="bg-white text-blue-700 hover:bg-blue-50 rounded-xl h-13 px-8 font-semibold text-base gap-2 shadow-xl shadow-blue-900/30">
                <Building2 className="w-4 h-4" />Je suis un cabinet — 14j gratuits
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/15 rounded-xl h-13 px-8 font-semibold text-base gap-2">
                <UserRound className="w-4 h-4" />Je suis remplaçant — Gratuit
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-950 text-gray-500 py-14">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-4 gap-10 mb-12">
            <div className="lg:col-span-2">
              <Logo variant="white" size="sm" className="mb-4" />
              <p className="text-sm leading-relaxed max-w-xs">
                La marketplace de référence du remplacement dentaire en France. Mise en relation simple, rapide et sécurisée.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Produit</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#comment-ca-marche" className="hover:text-white transition-colors">Comment ça marche</a></li>
                <li><a href="#tarifs" className="hover:text-white transition-colors">Tarifs</a></li>
                <li><a href="#temoignages" className="hover:text-white transition-colors">Témoignages</a></li>
                <li><Link href="/register" className="hover:text-white transition-colors">S'inscrire</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Légal & Contact</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">CGU</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Confidentialité</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Mentions légales</a></li>
                <li className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-800">
                  <Mail className="w-3.5 h-3.5" />
                  <span>contact@dentconnect.fr</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <p>© 2025 DentConnect. Tous droits réservés.</p>
            <p>Fait avec ❤️ pour les dentistes français</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
