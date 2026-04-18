'use client'

/**
 * COMPOSANT AUTOCOMPLETE RPPS
 * ----------------------------
 * Quand un cabinet tape son nom ou sa ville dans le formulaire d'inscription,
 * ce composant cherche dans le RPPS et propose des résultats.
 * Si le cabinet clique sur un résultat, les champs se remplissent automatiquement.
 */

import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Search, MapPin, CheckCircle } from 'lucide-react'

interface ResultatRpps {
  rpps: string
  nom: string
  prenom: string | null
  raison_sociale: string | null
  adresse: string | null
  code_postal: string | null
  ville: string | null
  departement: string | null
}

interface RppsAutocompleteProps {
  // Appelé quand l'utilisateur sélectionne un cabinet dans la liste
  onSelect: (cabinet: ResultatRpps) => void
}

export function RppsAutocomplete({ onSelect }: RppsAutocompleteProps) {
  const [query, setQuery] = useState('')
  const [resultats, setResultats] = useState<ResultatRpps[]>([])
  const [chargement, setChargement] = useState(false)
  const [ouvert, setOuvert] = useState(false)
  const [selectionne, setSelectionne] = useState<ResultatRpps | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Recherche avec délai (attend 300ms après la dernière frappe)
  useEffect(() => {
    if (query.length < 2) {
      setResultats([])
      setOuvert(false)
      return
    }

    if (debounceRef.current) clearTimeout(debounceRef.current)

    debounceRef.current = setTimeout(async () => {
      setChargement(true)
      try {
        const res = await fetch(`/api/rpps/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResultats(data.results ?? [])
        setOuvert(true)
      } catch {
        setResultats([])
      } finally {
        setChargement(false)
      }
    }, 300)
  }, [query])

  // Ferme la liste si on clique ailleurs
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOuvert(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelect(cabinet: ResultatRpps) {
    setSelectionne(cabinet)
    setQuery(cabinet.raison_sociale || `Dr. ${cabinet.prenom ?? ''} ${cabinet.nom}`.trim())
    setOuvert(false)
    onSelect(cabinet)
  }

  function nomAffiche(r: ResultatRpps): string {
    if (r.raison_sociale) return r.raison_sociale
    return `Dr. ${r.prenom ?? ''} ${r.nom}`.trim()
  }

  return (
    <div ref={containerRef} className="relative">
      <Label htmlFor="rpps-search">
        Recherchez votre cabinet
        <span className="ml-2 text-xs text-gray-400 font-normal">
          (nom, ville, ou code postal)
        </span>
      </Label>

      <div className="relative mt-1.5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          id="rpps-search"
          value={query}
          onChange={e => {
            setQuery(e.target.value)
            setSelectionne(null)
          }}
          placeholder="Ex: Cabinet Martin, Nantes, 44000..."
          className="pl-9"
          autoComplete="off"
        />
        {chargement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          </div>
        )}
      </div>

      {/* Liste des résultats */}
      {ouvert && resultats.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-white shadow-lg">
          {resultats.map((r) => (
            <button
              key={r.rpps}
              type="button"
              onClick={() => handleSelect(r)}
              className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 border-b last:border-0 transition-colors"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <div>
                <div className="font-medium text-sm text-gray-900">
                  {nomAffiche(r)}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {[r.adresse, r.code_postal, r.ville].filter(Boolean).join(' — ')}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  RPPS : {r.rpps}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {ouvert && resultats.length === 0 && query.length >= 2 && !chargement && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-white shadow-lg px-4 py-3 text-sm text-gray-500">
          Aucun cabinet trouvé. Vous pourrez remplir vos infos manuellement.
        </div>
      )}

      {/* Confirmation si un cabinet est sélectionné */}
      {selectionne && (
        <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
          <CheckCircle className="h-4 w-4" />
          Cabinet trouvé — les champs ont été pré-remplis
        </div>
      )}
    </div>
  )
}
