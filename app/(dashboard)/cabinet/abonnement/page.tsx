import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Zap, CreditCard, ShieldCheck } from 'lucide-react'

const FEATURES = [
  'Accès illimité à tous les profils remplaçants',
  'Alertes email sur les nouvelles disponibilités',
  'Messagerie intégrée sécurisée',
  'Publication d\'annonces illimitées',
  'Support prioritaire',
  'Annuaire vérifié de 42 000+ dentistes',
]

export default async function CabinetAbonnementPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cabinet } = await supabase
    .from('cabinets').select('abonnement_actif, abonnement_fin, stripe_subscription_id')
    .eq('user_id', user.id).single()

  const abonne = cabinet?.abonnement_actif ?? false

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="bg-white border-b border-gray-100 px-8 py-4 sticky top-0 z-10">
        <h1 className="text-lg font-bold text-gray-900">Abonnement</h1>
        <p className="text-sm text-gray-400">Gérez votre accès à DentConnect</p>
      </div>

      <div className="px-8 py-10 max-w-2xl mx-auto space-y-6">

        {abonne ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Abonnement actif</p>
                <p className="text-sm text-gray-400">
                  {cabinet?.abonnement_fin
                    ? `Prochain renouvellement le ${new Date(cabinet.abonnement_fin).toLocaleDateString('fr-FR')}`
                    : '49€/mois · Renouvellement automatique'}
                </p>
              </div>
            </div>
            <Button variant="outline" className="w-full rounded-xl border-gray-200 text-gray-500 text-sm">
              Gérer via le portail Stripe
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Carte offre */}
            <div className="bg-white rounded-2xl border-2 border-blue-500 p-8 relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                14 jours gratuits
              </div>

              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Plan Cabinet</h2>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-bold text-gray-900">49€</span>
                    <span className="text-gray-400">/mois</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-0.5">Sans engagement · Résiliable à tout moment</p>
                </div>
              </div>

              <ul className="space-y-2.5 mb-8">
                {FEATURES.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Button className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-base font-semibold gap-2 shadow-sm shadow-blue-200">
                <CreditCard className="w-4 h-4" />
                Commencer l'essai gratuit
              </Button>

              <p className="text-center text-xs text-gray-400 mt-3">
                Aucune carte requise pendant l'essai
              </p>
            </div>

            {/* Réassurance */}
            <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-4">
              <ShieldCheck className="w-5 h-5 text-gray-400 shrink-0" />
              <p className="text-sm text-gray-500">
                Paiement sécurisé par Stripe · Données chiffrées · Conforme RGPD
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
