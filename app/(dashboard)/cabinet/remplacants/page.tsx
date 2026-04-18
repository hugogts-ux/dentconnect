import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Search, MapPin, SlidersHorizontal, UserCircle, Lock } from 'lucide-react'

export default async function CabinetRemplacantsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cabinet } = await supabase
    .from('cabinets').select('abonnement_actif').eq('user_id', user.id).single()

  const abonne = cabinet?.abonnement_actif ?? false

  const { data: remplacants } = await supabase
    .from('remplacants')
    .select('id, prenom, nom, ville_principale, rayon_km, specialites, bio')
    .eq('visible', true)
    .limit(20)

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="bg-white border-b border-gray-100 px-8 py-4 sticky top-0 z-10">
        <h1 className="text-lg font-bold text-gray-900">Dentistes remplaçants</h1>
        <p className="text-sm text-gray-400">{remplacants?.length ?? 0} profils disponibles</p>
      </div>

      <div className="px-8 py-6 max-w-5xl mx-auto space-y-6">

        {!abonne && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center gap-4">
            <Lock className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-amber-800 text-sm">Abonnement requis pour contacter les remplaçants</p>
              <p className="text-xs text-amber-600 mt-0.5">Activez votre essai gratuit de 14 jours pour accéder aux coordonnées.</p>
            </div>
            <a href="/cabinet/abonnement">
              <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl shrink-0">
                Activer
              </Button>
            </a>
          </div>
        )}

        {/* Recherche */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
            <input
              type="text"
              placeholder="Nom, ville, spécialité..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm placeholder:text-gray-300 focus:outline-none focus:border-blue-300 transition"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-blue-300 hover:text-blue-600 transition-all">
            <SlidersHorizontal className="w-4 h-4" />
            Filtres
          </button>
        </div>

        {/* Grille profils */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {!remplacants || remplacants.length === 0 ? (
            <div className="col-span-3 bg-white rounded-2xl border border-gray-100 py-16 flex flex-col items-center text-center px-6">
              <UserCircle className="w-10 h-10 text-gray-200 mb-4" />
              <p className="font-semibold text-gray-700">Aucun remplaçant inscrit pour l'instant</p>
              <p className="text-sm text-gray-400 mt-1">Les profils apparaîtront ici dès que des remplaçants s'inscriront.</p>
            </div>
          ) : (
            remplacants.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:border-blue-200 hover:shadow-sm transition-all">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {r.prenom?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 text-sm">Dr. {r.prenom} {r.nom}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {r.ville_principale} · {r.rayon_km}km
                    </div>
                  </div>
                </div>

                {r.bio && (
                  <p className="text-xs text-gray-500 line-clamp-2 mb-3">{r.bio}</p>
                )}

                <div className="flex flex-wrap gap-1 mb-4">
                  {r.specialites?.slice(0, 3).map((s: string) => (
                    <span key={s} className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-lg text-xs capitalize">
                      {s.replace('_', ' ')}
                    </span>
                  ))}
                </div>

                <Button
                  size="sm"
                  variant={abonne ? 'default' : 'outline'}
                  className={`w-full rounded-xl text-xs h-8 ${abonne ? 'bg-blue-600 hover:bg-blue-700' : 'border-gray-200 text-gray-400'}`}
                  disabled={!abonne}
                >
                  {abonne ? 'Contacter' : <><Lock className="w-3 h-3 mr-1" />Abonnement requis</>}
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
