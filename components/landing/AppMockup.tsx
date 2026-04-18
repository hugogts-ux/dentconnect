// Mockup SVG de l'interface DentConnect — affiché dans le hero de la landing page
// Simule le dashboard remplaçant avec carte + liste d'annonces
export function AppMockup() {
  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Fenêtre navigateur */}
      <div className="rounded-2xl overflow-hidden shadow-2xl shadow-blue-900/40 border border-white/10">
        {/* Barre du navigateur */}
        <div className="bg-gray-800 px-4 py-3 flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 bg-gray-700 rounded-md px-3 py-1.5 text-xs text-gray-400 text-center">
            app.dentconnect.fr
          </div>
        </div>

        {/* App */}
        <div className="bg-gray-50 flex" style={{ height: '380px' }}>

          {/* Sidebar */}
          <div className="w-44 bg-white border-r border-gray-100 flex flex-col shrink-0">
            {/* Logo */}
            <div className="px-4 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 40 40" fill="none">
                    <path d="M20 7C16.5 7 13 9.5 13 13.5C13 16 13.8 17.5 14 19C14.2 20.5 14 22 13.5 25C13 28 13.5 33 16 33C17.5 33 18 31 19 28.5C19.5 27 19.8 26 20 26C20.2 26 20.5 27 21 28.5C22 31 22.5 33 24 33C26.5 33 27 28 26.5 25C26 22 25.8 20.5 26 19C26.2 17.5 27 16 27 13.5C27 9.5 23.5 7 20 7Z" fill="white"/>
                  </svg>
                </div>
                <span className="text-xs font-bold text-gray-800">DentConnect</span>
              </div>
            </div>

            {/* Nav items */}
            <div className="p-2 space-y-1 flex-1">
              {[
                { label: 'Tableau de bord', active: true },
                { label: 'Annonces', active: false },
                { label: 'Mon profil', active: false },
              ].map(item => (
                <div
                  key={item.label}
                  className={`px-3 py-2 rounded-lg text-xs font-medium ${
                    item.active ? 'bg-blue-600 text-white' : 'text-gray-400'
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </div>

            {/* Avatar */}
            <div className="p-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">D</div>
                <div>
                  <div className="text-xs font-medium text-gray-700">Dr. Dubois</div>
                  <div className="text-[10px] text-gray-400">Remplaçant</div>
                </div>
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top bar */}
            <div className="bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-gray-900">Annonces disponibles</div>
                <div className="text-xs text-gray-400">12 annonces près de vous</div>
              </div>
              <div className="bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1.5 rounded-lg">
                Mon profil
              </div>
            </div>

            {/* Corps : carte + liste */}
            <div className="flex flex-1 gap-0 overflow-hidden">

              {/* Carte simulée */}
              <div className="flex-1 relative bg-blue-50 overflow-hidden">
                {/* Fond carte stylisé */}
                <svg width="100%" height="100%" viewBox="0 0 300 280" preserveAspectRatio="xMidYMid slice">
                  {/* Routes principales */}
                  <rect width="300" height="280" fill="#e8f0fe" />
                  <path d="M0 140 Q75 100 150 140 Q225 180 300 140" stroke="#c7d7f9" strokeWidth="12" fill="none"/>
                  <path d="M150 0 Q130 70 150 140 Q170 210 150 280" stroke="#c7d7f9" strokeWidth="8" fill="none"/>
                  <path d="M0 80 Q100 60 200 90 Q250 100 300 80" stroke="#d1ddf9" strokeWidth="6" fill="none"/>
                  <path d="M0 200 Q80 180 160 200 Q220 215 300 200" stroke="#d1ddf9" strokeWidth="6" fill="none"/>
                  {/* Zones */}
                  <ellipse cx="90" cy="110" rx="45" ry="30" fill="#dce8fd" opacity="0.6"/>
                  <ellipse cx="200" cy="160" rx="40" ry="25" fill="#dce8fd" opacity="0.6"/>
                  {/* Villes */}
                  <circle cx="90" cy="110" r="3" fill="#94a3b8"/>
                  <circle cx="200" cy="160" r="3" fill="#94a3b8"/>
                  <circle cx="150" cy="80" r="2.5" fill="#94a3b8"/>
                  <circle cx="70" cy="190" r="2.5" fill="#94a3b8"/>
                  <circle cx="240" cy="100" r="2.5" fill="#94a3b8"/>
                  {/* Marqueurs annonces */}
                  {[
                    { x: 95, y: 105, color: '#f59e0b' },
                    { x: 198, y: 155, color: '#2563eb' },
                    { x: 148, y: 78, color: '#8b5cf6' },
                    { x: 72, y: 185, color: '#f59e0b' },
                    { x: 238, y: 96, color: '#2563eb' },
                  ].map((m, i) => (
                    <g key={i}>
                      <circle cx={m.x} cy={m.y} r="10" fill={m.color} opacity="0.2"/>
                      <path
                        d={`M${m.x} ${m.y - 12} C${m.x - 7} ${m.y - 12} ${m.x - 10} ${m.y - 6} ${m.x - 10} ${m.y - 2} C${m.x - 10} ${m.y + 4} ${m.x} ${m.y + 10} ${m.x} ${m.y + 10} C${m.x} ${m.y + 10} ${m.x + 10} ${m.y + 4} ${m.x + 10} ${m.y - 2} C${m.x + 10} ${m.y - 6} ${m.x + 7} ${m.y - 12} ${m.x} ${m.y - 12}Z`}
                        fill={m.color}
                      />
                      <circle cx={m.x} cy={m.y - 3} r="3" fill="white"/>
                    </g>
                  ))}
                </svg>

                {/* Légende */}
                <div className="absolute bottom-3 left-3 bg-white/90 rounded-xl p-2 shadow-sm">
                  {[['#f59e0b', 'Ponctuel'], ['#8b5cf6', 'Régulier'], ['#2563eb', 'Long terme']].map(([c, l]) => (
                    <div key={l as string} className="flex items-center gap-1.5 text-[10px] text-gray-500">
                      <div className="w-2 h-2 rounded-full" style={{ background: c as string }} />
                      {l}
                    </div>
                  ))}
                </div>

                {/* Selector région */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-white/90 rounded-lg px-2 py-1 shadow-sm flex gap-1">
                  {['Métropole', 'Guadeloupe', 'Réunion'].map((r, i) => (
                    <div key={r} className={`text-[9px] font-medium px-1.5 py-0.5 rounded ${i === 0 ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>
                      {r}
                    </div>
                  ))}
                </div>
              </div>

              {/* Liste annonces */}
              <div className="w-40 bg-white border-l border-gray-100 flex flex-col">
                {/* Search */}
                <div className="p-2 border-b border-gray-50">
                  <div className="bg-gray-50 rounded-lg px-2 py-1.5 text-[10px] text-gray-300">
                    🔍 Ville, spécialité...
                  </div>
                </div>

                {/* Cards */}
                <div className="flex-1 overflow-hidden p-2 space-y-2">
                  {[
                    { titre: 'Remplacement Lyon', ville: 'Lyon · 69006', type: 'Long terme', color: 'bg-blue-50 text-blue-600', date: '1 juil → 31 juil' },
                    { titre: 'Cabinet Nantes', ville: 'Nantes · 44000', type: 'Ponctuel', color: 'bg-amber-50 text-amber-600', date: '15 juil → 18 juil' },
                    { titre: 'Dr. Petit Paris', ville: 'Paris · 75008', type: 'Régulier', color: 'bg-violet-50 text-violet-600', date: 'Chaque lundi' },
                  ].map((a, i) => (
                    <div key={i} className="bg-white border border-gray-100 rounded-xl p-2 hover:border-blue-200 transition-colors">
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <p className="text-[10px] font-semibold text-gray-800 leading-tight">{a.titre}</p>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded-md font-semibold shrink-0 ${a.color}`}>{a.type}</span>
                      </div>
                      <p className="text-[9px] text-gray-400 mb-1">{a.ville}</p>
                      <p className="text-[9px] text-gray-400 mb-1.5">{a.date}</p>
                      <div className="flex justify-end">
                        <div className="text-[9px] font-semibold text-blue-600">Postuler →</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reflet en bas */}
      <div className="absolute -bottom-6 left-8 right-8 h-8 bg-gradient-to-b from-blue-900/20 to-transparent blur-lg rounded-full" />
    </div>
  )
}
