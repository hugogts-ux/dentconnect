import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SidebarNav } from '@/components/layout/SidebarNav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return (
    <div className="min-h-screen flex bg-gray-50">
      <SidebarNav role={profile?.role ?? 'remplacant'} userEmail={user.email ?? ''} />
      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  )
}
