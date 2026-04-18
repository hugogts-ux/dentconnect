/**
 * API RECHERCHE RPPS
 * GET /api/rpps/search?q=martin+nantes
 *
 * Retourne les dentistes correspondant à la recherche.
 * Utilisé dans le formulaire d'inscription cabinet pour auto-remplir les infos.
 */

import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim()

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] })
  }

  const supabase = await createClient()

  // Recherche full-text sur nom, prénom, ville, code postal
  const { data, error } = await supabase
    .from('rpps_dentistes')
    .select('rpps, nom, prenom, raison_sociale, adresse, code_postal, ville, departement')
    .textSearch('recherche', q, {
      type: 'websearch',
      config: 'french',
    })
    .limit(8)

  if (error) {
    console.error('Erreur recherche RPPS:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }

  return NextResponse.json({ results: data ?? [] })
}
