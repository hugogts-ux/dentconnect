import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AnimatedCounter } from '@/components/ui/AnimatedCounter'
import {
  FileText, Users, Plus, MapPin, Calendar,
  TrendingUp, Clock, ChevronRight, Zap,
  ArrowUpRight,
} from 'lucide-react'
import Link from 'next/link'

function cn(...c: (string | boolean | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export default async function CabinetAnnoncesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cabinet } = await supabase
    .from('cabinets').select('*').eq('user_id', user.id).single()

  const { data: annonces } = await supabase
    .from('annonces').select('*, candidatures(id)')
    .eq('cabinet_id', cabinet?.id ?? '')
    .order('created_at', { ascending: false })

  const actives     = annonces?.filter(a => a.statut === 'active')  ?? []
  const pourvues    = annonces?.filter(a => a.statut === 'pourvue') ?? []
  const abonne      = cabinet?.abonnement_actif ?? false
  const totalCandidatures = annonces?.reduce((acc, a) => acc + (a.candidatures?.length ?? 0), 0) ?? 0

  const STATUT_STYLE: Record<string, string> = {
    active:   'bg-emerald-50 text-emerald-700',
    pourvue:  'bg-blue-50 text-blue-700',
    expiree:  'bg-gray-100 text-gray-400',
    brouillon:'bg-amber-50 text-amber-600',
  }
  const STATUT_LABEL: Record<string, string> = {
    active: 'Active', pourvue: 'Pourvue', expiree: 'Expirée', brouillon: 'Brouillon',
  }

  return (
    <div className="min-h-screen bg-gray-50/60">

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-lg font-bold text-gray-900">
            {cabinet?.nom ?? 'Mon cabinet'}
          </h1>
          <p className="text-sm text-gray-400">{cabinet?.ville ?? 'Complétez votre profil'}</p>
        </div>
        <Link href="/cabinet/annonces/nouvelle">
          <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl h-9 gap-2 text-sm shadow-sm shadow-blue-200">
            <Plus className="w-3.5 h-3.5" />
            Nouvelle annonce
          </Button>
        </Link>
      </div>

      <div className="px-8 py-8 max-w-5xl mx-auto space-y-8">

        {/* Bannière abonnement */}
        {!abonne && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
            <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/5 rounded-full" />
            <div className="absolute -right-4 bottom-0 w-24 h-24 bg-white/5 rounded-full" />
            <div className="relative flex items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Activez votre accès complet</p>
                  <p className="text-blue-200 text-sm mt-0.5">
                    14 jours gratuits · puis 49€/mois · Annulez à tout moment
                  </p>
                </div>
              </div>
              <Link href="/cabinet/abonnement" className="shrink-0">
                <Button className="bg-white text-blue-600 hover:bg-blue-50 rounded-xl font-semibold h-10">
                  Commencer l'essai
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Annonces actives',       valeur: actives.length,          icon: FileText,   color: 'blue',  trend: null },
            { label: 'Candidatures reçues',      valeur: totalCandidatures,       icon: Users,      color: 'green', trend: null },
            { label: 'Total publié',            valeur: annonces?.length ?? 0,   icon: Clock,      color: 'gray',  trend: null },
          ].map((s) => {
            const Icon = s.icon
            const bg: Record<string, string> = {
              blue:  'bg-blue-50 text-blue-600',
              green: 'bg-emerald-50 text-emerald-600',
              gray:  'bg-gray-100 text-gray-500',
            }
            return (
              <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:shadow-sm transition-shadow">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${bg[s.color]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                  <AnimatedCounter value={s.valeur} />
                </div>
                  <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Annonces */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
            <h2 className="font-semibold text-gray-900">Mes annonces</h2>
            <span className="text-xs text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full">
              {annonces?.length ?? 0} au total
            </span>
          </div>

          {!annonces || annonces.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center px-6">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-5">
                <FileText className="w-7 h-7 text-blue-400" />
              </div>
              <p className="font-semibold text-gray-900 text-lg">Aucune annonce publiée</p>
              <p className="text-sm text-gray-400 mt-2 max-w-xs">
                Créez votre première annonce et trouvez un remplaçant en moins de 48h.
              </p>
              <Link href="/cabinet/annonces/nouvelle" className="mt-6">
                <Button className="bg-blue-600 hover:bg-blue-700 rounded-xl gap-2">
                  <Plus className="w-4 h-4" />
                  Créer ma première annonce
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {annonces.map((a) => (
                <div key={a.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/70 transition-colors cursor-pointer group">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate text-sm">{a.titre}</p>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium shrink-0', STATUT_STYLE[a.statut])}>
                        {STATUT_LABEL[a.statut]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />{a.ville}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(a.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        {' – '}
                        {new Date(a.date_fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  {(a.candidatures?.length ?? 0) > 0 && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg shrink-0">
                      <Users className="w-3 h-3" />
                      {a.candidatures.length}
                    </span>
                  )}
                  <ArrowUpRight className="w-4 h-4 text-gray-200 group-hover:text-blue-400 transition-colors shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA Remplaçants */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">42 000+ dentistes référencés</p>
              <p className="text-sm text-gray-400 mt-0.5">Consultez les profils disponibles près de chez vous</p>
            </div>
          </div>
          <Link href="/cabinet/remplacants">
            <Button variant="outline" className="rounded-xl border-gray-200 gap-2 text-sm shrink-0">
              Voir les profils
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

      </div>
    </div>
  )
}
