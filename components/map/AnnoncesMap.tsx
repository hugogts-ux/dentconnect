'use client'

import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { getCoords } from '@/lib/geo/villes-france'
import { Calendar, Percent, ArrowUpRight } from 'lucide-react'

// Marqueur personnalisé (pin coloré)
const createIcon = (color: string) => L.divIcon({
  html: `<div style="
    width:28px;height:28px;
    background:${color};
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    border:3px solid white;
    box-shadow:0 2px 8px rgba(0,0,0,0.25);
  "></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -32],
  className: '',
})

const TYPE_COLORS: Record<string, string> = {
  ponctuel: '#f59e0b',
  regulier: '#8b5cf6',
  long:     '#2563eb',
}
const TYPE_LABELS: Record<string, string> = {
  ponctuel: 'Ponctuel',
  regulier: 'Régulier',
  long:     'Long terme',
}

// Régions avec leur centre et zoom
const REGIONS = [
  { id: 'metro',  label: 'Métropole',   center: [46.6034, 2.3488]  as [number,number], zoom: 5 },
  { id: 'gp',     label: 'Guadeloupe',  center: [16.2415, -61.5330] as [number,number], zoom: 10 },
  { id: 'mq',     label: 'Martinique',  center: [14.6037, -61.0730] as [number,number], zoom: 10 },
  { id: 'gf',     label: 'Guyane',      center: [4.9224,  -52.3135] as [number,number], zoom: 7  },
  { id: 're',     label: 'Réunion',     center: [-20.8789, 55.4481] as [number,number], zoom: 10 },
  { id: 'yt',     label: 'Mayotte',     center: [-12.7806, 45.2278] as [number,number], zoom: 11 },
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
}

// Composant qui fait voler la carte vers une région
function FlyTo({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 })
  }, [map, center, zoom])
  return null
}

// Zoom initial sur la France métropolitaine
function InitialView() {
  const map = useMap()
  useEffect(() => {
    map.setView([46.6034, 2.3488], 5)
  }, [map])
  return null
}

export function AnnoncesMap({ annonces }: { annonces: Annonce[] }) {
  const [region, setRegion] = useState<typeof REGIONS[0]>(REGIONS[0])
  const [flyTarget, setFlyTarget] = useState<{ center: [number,number]; zoom: number } | null>(null)

  const marqueurs = annonces
    .map(a => ({ annonce: a, coords: getCoords(a.ville, a.code_postal) }))
    .filter((m): m is { annonce: Annonce; coords: [number,number] } => m.coords !== null)

  function goToRegion(r: typeof REGIONS[0]) {
    setRegion(r)
    setFlyTarget({ center: r.center, zoom: r.zoom })
  }

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden">

      {/* Sélecteur de région — flottant en haut */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] flex gap-1 bg-white/90 backdrop-blur-sm rounded-xl shadow-md p-1">
        {REGIONS.map(r => (
          <button
            key={r.id}
            onClick={() => goToRegion(r)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              region.id === r.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <MapContainer
        center={[46.6034, 2.3488]}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />

        {/* Navigation vers la région sélectionnée */}
        {flyTarget && <FlyTo center={flyTarget.center} zoom={flyTarget.zoom} />}

        {/* Marqueurs */}
        {marqueurs.map(({ annonce, coords }) => {
          const color = TYPE_COLORS[annonce.type_remplacement] ?? '#2563eb'
          return (
            <Marker key={annonce.id} position={coords} icon={createIcon(color)}>
              <Popup maxWidth={260} className="dentconnect-popup">
                <div className="p-1 space-y-2">
                  <div>
                    <span
                      className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-1"
                      style={{ background: color + '20', color }}
                    >
                      {TYPE_LABELS[annonce.type_remplacement]}
                    </span>
                    <p className="font-semibold text-gray-900 text-sm leading-tight">{annonce.titre}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{annonce.ville} · {annonce.code_postal}</p>
                  </div>
                  <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-gray-300" />
                      {new Date(annonce.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      {' → '}
                      {new Date(annonce.date_fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    {annonce.retrocession && (
                      <div className="flex items-center gap-1.5">
                        <Percent className="w-3 h-3 text-gray-300" />
                        {annonce.retrocession}% de rétrocession
                      </div>
                    )}
                  </div>
                  <button className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
                    Voir l'annonce <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {/* Légende */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-md px-3 py-2.5 z-[1000] space-y-1.5">
        {Object.entries(TYPE_LABELS).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2 text-xs text-gray-600">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: TYPE_COLORS[key] }} />
            {label}
          </div>
        ))}
      </div>

      {/* Compteur */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-md px-3 py-2 z-[1000]">
        <span className="text-xs font-semibold text-gray-700">
          {marqueurs.length} annonce{marqueurs.length > 1 ? 's' : ''}
        </span>
      </div>

    </div>
  )
}
