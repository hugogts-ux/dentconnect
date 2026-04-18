// Avatars professionnels stylisés en SVG
// Inspirés des illustrations de type "Notionfaces" / "Bigheads"

interface AvatarProps {
  variant: 1 | 2 | 3
  size?: number
}

export function AvatarIllustration({ variant, size = 48 }: AvatarProps) {
  const configs = {
    1: { // Femme cheveux longs, blouse blanche
      bg: '#E8F4FF',
      skin: '#FDDBB4',
      hair: '#4A3728',
      blouse: '#FFFFFF',
      accent: '#2563eb',
    },
    2: { // Homme cheveux courts, costume
      bg: '#EEF2FF',
      skin: '#F5CFA0',
      hair: '#2C2C2C',
      blouse: '#1e40af',
      accent: '#60a5fa',
    },
    3: { // Femme cheveux attachés, blouse
      bg: '#F0FDF4',
      skin: '#FDDBB4',
      hair: '#6B4226',
      blouse: '#FFFFFF',
      accent: '#16a34a',
    },
  }

  const c = configs[variant]

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Fond */}
      <circle cx="40" cy="40" r="40" fill={c.bg} />

      {/* Corps / Blouse */}
      <path d="M15 80 C15 60 25 55 40 55 C55 55 65 60 65 80" fill={c.blouse} />
      {/* Col */}
      <path d="M33 55 L40 65 L47 55" fill={c.skin} stroke={c.bg} strokeWidth="1"/>

      {/* Détail blouse (stéthoscope stylisé) */}
      {variant !== 2 && (
        <path d="M35 62 Q38 68 42 65 Q45 62 44 58" stroke={c.accent} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      )}
      {variant === 2 && (
        <>
          <rect x="35" y="56" width="10" height="1.5" rx="0.75" fill={c.accent} opacity="0.6"/>
          <rect x="36" y="59" width="8" height="1.5" rx="0.75" fill={c.accent} opacity="0.4"/>
        </>
      )}

      {/* Cou */}
      <rect x="35" y="46" width="10" height="10" rx="3" fill={c.skin} />

      {/* Visage */}
      <ellipse cx="40" cy="35" rx="14" ry="16" fill={c.skin} />

      {/* Cheveux selon variant */}
      {variant === 1 && (
        <>
          <ellipse cx="40" cy="22" rx="15" ry="8" fill={c.hair} />
          <path d="M25 28 Q22 45 24 56" stroke={c.hair} strokeWidth="5" strokeLinecap="round"/>
          <path d="M55 28 Q58 45 56 56" stroke={c.hair} strokeWidth="5" strokeLinecap="round"/>
        </>
      )}
      {variant === 2 && (
        <>
          <ellipse cx="40" cy="21" rx="14" ry="7" fill={c.hair} />
          <rect x="26" y="21" width="6" height="12" rx="3" fill={c.hair} />
          <rect x="48" y="21" width="6" height="12" rx="3" fill={c.hair} />
        </>
      )}
      {variant === 3 && (
        <>
          <ellipse cx="40" cy="21" rx="15" ry="8" fill={c.hair} />
          <ellipse cx="40" cy="17" rx="10" ry="5" fill={c.hair} />
          <ellipse cx="55" cy="26" rx="4" ry="8" fill={c.hair} />
          <circle cx="40" cy="15" r="6" fill={c.hair} />
          <path d="M34 15 Q40 12 46 15" stroke={c.accent} strokeWidth="1.5" fill="none"/>
        </>
      )}

      {/* Yeux */}
      <ellipse cx="35" cy="34" rx="2.5" ry="3" fill="#2C2C2C" />
      <ellipse cx="45" cy="34" rx="2.5" ry="3" fill="#2C2C2C" />
      <circle cx="36" cy="33" r="0.8" fill="white" />
      <circle cx="46" cy="33" r="0.8" fill="white" />

      {/* Sourcils */}
      <path d="M32 30 Q35 28.5 38 30" stroke="#4A3728" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M42 30 Q45 28.5 48 30" stroke="#4A3728" strokeWidth="1.2" fill="none" strokeLinecap="round"/>

      {/* Nez */}
      <path d="M39 36 Q38 40 40 41 Q42 40 41 36" stroke={c.skin} strokeWidth="1" fill="none" opacity="0.5"/>

      {/* Sourire */}
      <path d="M35 43 Q40 47 45 43" stroke="#C0836A" strokeWidth="1.5" fill="none" strokeLinecap="round"/>

      {/* Joues */}
      <circle cx="31" cy="40" r="4" fill="#FFB3A0" opacity="0.3"/>
      <circle cx="49" cy="40" r="4" fill="#FFB3A0" opacity="0.3"/>
    </svg>
  )
}
