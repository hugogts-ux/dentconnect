'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/ui/logo'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, FileText, Users, CreditCard,
  UserCircle, Search, LogOut, Bell,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const NAV_CABINET: NavItem[] = [
  { label: 'Tableau de bord',   href: '/cabinet/annonces',    icon: LayoutDashboard },
  { label: 'Mes annonces',      href: '/cabinet/annonces',    icon: FileText },
  { label: 'Remplaçants',       href: '/cabinet/remplacants', icon: Users },
  { label: 'Abonnement',        href: '/cabinet/abonnement',  icon: CreditCard },
]

const NAV_REMPLACANT: NavItem[] = [
  { label: 'Tableau de bord',   href: '/remplacant/annonces', icon: LayoutDashboard },
  { label: 'Annonces',          href: '/remplacant/annonces', icon: Search },
  { label: 'Mon profil',        href: '/remplacant/profil',   icon: UserCircle },
]

export function SidebarNav({ role, userEmail }: { role: string; userEmail: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const items = role === 'cabinet' ? NAV_CABINET : NAV_REMPLACANT

  const initiale = userEmail?.[0]?.toUpperCase() ?? '?'

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-60 shrink-0 flex flex-col bg-white border-r border-gray-100 min-h-screen sticky top-0">

      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <Logo size="sm" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5">
        <p className="px-3 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
          {role === 'cabinet' ? 'Cabinet' : 'Remplaçant'}
        </p>
        {items.map((item) => {
          const Icon = item.icon
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                active
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              )}
            >
              <Icon className={cn('w-4 h-4 shrink-0 transition-colors', active ? 'text-white' : 'text-gray-400 group-hover:text-gray-600')} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Notifications */}
      <div className="px-3 pb-2">
        <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition-all">
          <Bell className="w-4 h-4 shrink-0" />
          Notifications
          <span className="ml-auto bg-blue-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-semibold">3</span>
        </button>
      </div>

      {/* User footer */}
      <div className="border-t border-gray-100 p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initiale}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-700 truncate">{userEmail}</p>
            <p className="text-[11px] text-gray-400">{role === 'cabinet' ? 'Cabinet' : 'Remplaçant'}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Se déconnecter"
            className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
