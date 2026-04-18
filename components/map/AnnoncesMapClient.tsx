'use client'

// Wrapper pour charger la carte uniquement côté client (pas de SSR)
// Leaflet a besoin du navigateur pour fonctionner
import dynamic from 'next/dynamic'

const AnnoncesMap = dynamic(
  () => import('./AnnoncesMap').then(m => m.AnnoncesMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-gray-50 rounded-2xl flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-400">Chargement de la carte...</p>
        </div>
      </div>
    ),
  }
)

export { AnnoncesMap }
