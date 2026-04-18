import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from '@/components/remplacant/DashboardClient'

export default async function RemplacantAnnoncesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: remplacant }, { data: annonces }] = await Promise.all([
    supabase.from('remplacants').select('*').eq('user_id', user.id).single(),
    supabase.from('annonces')
      .select('*, cabinets(nom, ville, code_postal)')
      .eq('statut', 'active')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  // Candidatures déjà envoyées par ce remplaçant
  const { data: candidatures } = remplacant
    ? await supabase
        .from('candidatures')
        .select('annonce_id')
        .eq('remplacant_id', remplacant.id)
    : { data: [] }

  const candidaturesExistantes = candidatures?.map(c => c.annonce_id) ?? []

  return (
    <DashboardClient
      annonces={annonces ?? []}
      remplacant={remplacant}
      candidaturesExistantes={candidaturesExistantes}
    />
  )
}
