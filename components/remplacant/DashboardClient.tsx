'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AnnoncesMap } from '@/components/map/AnnoncesMapClient'
import { toast } from 'sonner'
import {
  MapPin, Calendar, Percent, Search, UserCircle,
  Sparkles, Building2, ArrowUpRight, SlidersHorizontal,
  Map, Send, CheckCircle2, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const TYPE_LABELS: Record<string, string> = {
  ponctuel: 'Ponctuel',
  regulier: 'Régulier',
  long:     'Long terme',
}
const TYPE_COLORS: Record<string, string> = {
  ponctuel: 'bg-amber-50 text-amber-700',
  regulier: 'bg-violet-50 text-violet-700',
  long:     'bg-blue-50 text-blue-700',
}

const FILTRES = [
  { val: 'tous',     label: 'Tous' },
  { val: 'ponctuel', label: 'Ponctuel' },
  { val: 'regulier', label: 'Régulier' },
  { val: 'long',     label: 'Long terme' },
]

interface Annonce {
  id: string
  titre: string
  ville: string
  code_postal: string
  date_debut: string
  date_fin: string
  type_remplacement: string
  retrocession?: number
  specialites?: string[]
  cabinets?: { nom: string; ville: string } | null
}

interface Props {
  annonces: Annonce[]
  remplacant: { id: string; prenom?: string; nom?: string; ville_principale?: string } | null
  candidaturesExistantes: string[] // ids d'annonces déjà postulées
}

export function DashboardClient({ annonces, remplacant, candidaturesExistantes }: Props) {
  const supabase = createClient()
  const [filtre, setFiltre] = useState('tous')
  const [recherche, setRecherche] = useState('')
  const [postulees, setPostulees] = useState<Set<string>>(new Set(candidaturesExistantes))
  const [loading, setLoading] = useState<string | null>(null) // id de l'annonce en cours

  const profilComplet = remplacant?.prenom && remplacant?.ville_principale

  // Filtrage en temps réel
  const annoncesFiltered = annonces.filter(a => {
    const matchFiltre = filtre === 'tous' || a.type_remplacement === filtre
    const matchRecherche = !recherche ||
      a.ville.toLowerCase().includes(recherche.toLowerCase()) ||
      a.titre.toLowerCase().includes(recherche.toLowerCase()) ||
      a.code_postal.includes(recherche)
    return matchFiltre && matchRecherche
  })

  async function postuler(annonce: Annonce) {
    if (!remplacant?.id) {
      toast.error('Complétez votre profil avant de postuler.')
      return
    }
    if (postulees.has(annonce.id)) return

    setLoading(annonce.id)

    const { error } = await supabase.from('candidatures').insert({
      annonce_id: annonce.id,
      remplacant_id: remplacant.id,
      message: null,
    })

    if (error) {
      toast.error('Erreur lors de la candidature.', { description: error.message })
    } else {
      setPostulees(prev => new Set([...prev, annonce.id]))
      toast.success(`Candidature envoyée !`, {
        description: `${annonce.titre} — ${annonce.ville}`,
      })
    }
    setLoading(null)
  }

  return (
    <div className="min-h-screen bg-gray-50/60">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-lg font-bold text-gray-900">
            {remplacant?.prenom ? `Dr. ${remplacant.prenom} ${remplacant.nom}` : 'Mon espace'}
          </h1>
          <p className="text-sm text-gray-400">
            {annoncesFiltered.length} annonce{annoncesFiltered.length > 1 ? 's' : ''} correspond{annoncesFiltered.length > 1 ? 'ent' : ''} à vos critères
          </p>
        </div>
        <Link href="/remplacant/profil">
          <Button variant="outline" className="rounded-xl h-9 gap-2 text-sm border-gray-200">
            <UserCircle className="w-3.5 h-3.5" />
            Mon profil
          </Button>
        </Link>
      </div>

      <div className="px-8 py-6 max-w-7xl mx-auto space-y-6">

        {/* Bannière profil incomplet */}
        {!profilComplet && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-5 text-white">
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/5 rounded-full" />
            <div className="relative flex items-center justify-between gap-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Complétez votre profil pour être visible</p>
                  <p className="text-indigo-200 text-xs mt-0.5">Ajoutez vos spécialités, disponibilités et zone géographique.</p>
                </div>
              </div>
              <Link href="/remplacant/profil" className="shrink-0">
                <Button className="bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl font-semibold h-9 text-sm">
                  Compléter
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Layout carte + liste */}
        <div className="flex gap-6" style={{ minHeight: '600px' }}>

          {/* Carte */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-blue-500" />
              <h2 className="font-semibold text-gray-900 text-sm">Annonces sur la carte</h2>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-auto">
                {annoncesFiltered.length} résultat{annoncesFiltered.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex-1 min-h-[520px]">
              <AnnoncesMap annonces={annoncesFiltered} />
            </div>
          </div>

          {/* Liste */}
          <div className="w-96 shrink-0 flex flex-col gap-3">

            {/* Recherche */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
              <input
                type="text"
                value={recherche}
                onChange={e => setRecherche(e.target.value)}
                placeholder="Ville, spécialité..."
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-white border border-gray-200 text-sm placeholder:text-gray-300 focus:outline-none focus:border-blue-300 transition"
              />
              {recherche && (
                <button
                  onClick={() => setRecherche('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
                >×</button>
              )}
            </div>

            {/* Filtres — fonctionnels */}
            <div className="flex gap-1.5">
              {FILTRES.map(f => (
                <button
                  key={f.val}
                  onClick={() => setFiltre(f.val)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    filtre === f.val
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                      : 'bg-white border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Liste scrollable */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5" style={{ maxHeight: '480px' }}>
              {annoncesFiltered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 flex flex-col items-center py-12 text-center px-4">
                  <Search className="w-8 h-8 text-gray-200 mb-3" />
                  <p className="font-medium text-gray-700 text-sm">Aucune annonce</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {recherche ? 'Essayez avec d\'autres mots-clés.' : 'Revenez bientôt !'}
                  </p>
                </div>
              ) : (
                annoncesFiltered.map(a => {
                  const cabinet = a.cabinets
                  const typeColor = TYPE_COLORS[a.type_remplacement] ?? 'bg-gray-50 text-gray-500'
                  const typeLabel = TYPE_LABELS[a.type_remplacement] ?? a.type_remplacement
                  const dejaPostule = postulees.has(a.id)
                  const enCours = loading === a.id

                  return (
                    <div
                      key={a.id}
                      className="bg-white rounded-2xl border border-gray-100 p-4 hover:border-blue-200 hover:shadow-sm transition-all group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-semibold text-gray-900 text-sm group-hover:text-blue-700 transition-colors leading-tight">
                          {a.titre}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-lg font-medium shrink-0 ${typeColor}`}>
                          {typeLabel}
                        </span>
                      </div>

                      <p className="text-xs text-gray-400 mb-2.5">{cabinet?.nom ?? 'Cabinet dentaire'}</p>

                      <div className="space-y-1 mb-3">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <MapPin className="w-3 h-3 text-gray-300" />
                          {a.ville} · {a.code_postal}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Calendar className="w-3 h-3 text-gray-300" />
                          {new Date(a.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          {' → '}
                          {new Date(a.date_fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        </div>
                        {a.retrocession && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Percent className="w-3 h-3 text-gray-300" />
                            {a.retrocession}% rétrocession
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-gray-50">
                        <div className="flex gap-1">
                          {a.specialites?.slice(0, 2).map((s: string) => (
                            <span key={s} className="px-1.5 py-0.5 bg-gray-50 rounded text-xs text-gray-400 capitalize">
                              {s.replace('_', ' ')}
                            </span>
                          ))}
                        </div>

                        {/* Bouton postuler fonctionnel */}
                        <button
                          onClick={() => postuler(a)}
                          disabled={dejaPostule || enCours}
                          className={`flex items-center gap-1 text-xs font-semibold transition-all px-2.5 py-1.5 rounded-lg ${
                            dejaPostule
                              ? 'text-green-600 bg-green-50 cursor-default'
                              : enCours
                              ? 'text-blue-400 bg-blue-50 cursor-wait'
                              : 'text-blue-600 hover:bg-blue-50 hover:text-blue-700'
                          }`}
                        >
                          {dejaPostule ? (
                            <><CheckCircle2 className="w-3.5 h-3.5" /> Postulé</>
                          ) : enCours ? (
                            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Envoi...</>
                          ) : (
                            <><Send className="w-3.5 h-3.5" /> Postuler</>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
