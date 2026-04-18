import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  variant?: 'default' | 'white' | 'icon-only'
  size?: 'sm' | 'md' | 'lg'
}

export function Logo({ className, variant = 'default', size = 'md' }: LogoProps) {
  const sizes = { sm: 24, md: 32, lg: 44 }
  const s = sizes[size]
  const textColor = variant === 'white' ? 'text-white' : 'text-gray-900'
  const textSizes = { sm: 'text-base', md: 'text-xl', lg: 'text-2xl' }

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {/* Icône dent stylisée */}
      <svg
        width={s}
        height={s}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Fond carré arrondi */}
        <rect width="40" height="40" rx="10" fill={variant === 'white' ? 'white' : '#1d6fd8'} />

        {/* Forme dent simplifiée */}
        <path
          d="M20 7C16.5 7 13 9.5 13 13.5C13 16 13.8 17.5 14 19C14.2 20.5 14 22 13.5 25C13 28 13.5 33 16 33C17.5 33 18 31 19 28.5C19.5 27 19.8 26 20 26C20.2 26 20.5 27 21 28.5C22 31 22.5 33 24 33C26.5 33 27 28 26.5 25C26 22 25.8 20.5 26 19C26.2 17.5 27 16 27 13.5C27 9.5 23.5 7 20 7Z"
          fill={variant === 'white' ? '#1d6fd8' : 'white'}
        />
      </svg>

      {/* Texte du logo */}
      {variant !== 'icon-only' && (
        <span className={cn('font-bold tracking-tight', textSizes[size], textColor)}>
          Dent<span className={variant === 'white' ? 'text-blue-200' : 'text-blue-600'}>C</span>onnect
        </span>
      )}
    </div>
  )
}
