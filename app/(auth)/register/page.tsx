'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Building2, UserRound, CheckCircle2, ArrowRight, ChevronLeft } from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import type { UserRole } from '@/types'

const AVANTAGES_CABINET = [
  'Accès illimité aux profils remplaçants',
  'Alertes par email sur les nouvelles disponibilités',
  'Messagerie intégrée sécurisée',
  'Annuaire vérifié de dentistes qualifiés',
]

const AVANTAGES_REMPLACANT = [
  'Profil visible par tous les cabinets de France',
  'Alertes sur les annonces près de chez vous',
  'Messagerie intégrée sécurisée',
  '100% gratuit, sans commission',
]

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()

  const [role, setRole] = useState<UserRole | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [confirme, setConfirme] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!role) return
    setLoading(true)
    setErreur(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: { role },
      },
    })

    if (error) {
      setErreur(
        error.message.includes('already registered')
          ? 'Un compte existe déjà avec cet email.'
          : 'Une erreur est survenue. Réessayez.'
      )
      setLoading(false)
      return
    }

    setConfirme(true)
    setLoading(false)
  }

  if (confirme) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
        <div className="text-center max-w-md space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Vérifiez votre email</h1>
          <p className="text-gray-500">
            Un lien de confirmation a été envoyé à{' '}
            <span className="font-medium text-gray-900">{email}</span>.
            <br />Cliquez dessus pour activer votre compte.
          </p>
          <p className="text-sm text-gray-400">
            Pas reçu ? Vérifiez vos spams.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">

      {/* ---- PANNEAU GAUCHE — Branding ---- */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 to-blue-900 text-white flex-col justify-between p-12">
        <div>
          <div className="mb-16">
            <Logo variant="white" size="md" />
          </div>

          <div className="space-y-6">
            <h2 className="text-3xl font-bold leading-snug">
              La plateforme de référence du remplacement dentaire en France
            </h2>
            <p className="text-blue-200 text-lg leading-relaxed">
              Fini les groupes Facebook. Trouvez le bon remplaçant ou le bon cabinet, rapidement et en toute confiance.
            </p>
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-2 gap-6">
            {[
              { valeur: '42 000+', label: 'Dentistes référencés' },
              { valeur: '100%', label: 'Gratuit pour les remplaçants' },
              { valeur: 'DOM-TOM', label: 'Couverture nationale' },
              { valeur: '< 48h', label: 'Pour trouver un remplaçant' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold">{stat.valeur}</div>
                <div className="text-blue-200 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-blue-300 text-sm">
          © 2025 DentConnect — Tous droits réservés
        </p>
      </div>

      {/* ---- PANNEAU DROIT — Formulaire ---- */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-16 xl:px-24 bg-white">

        {/* Logo mobile */}
        <div className="lg:hidden mb-10">
          <Logo size="md" />
        </div>

        <div className="max-w-md w-full mx-auto space-y-8">

          {/* Choix du rôle */}
          {!role && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
                <p className="text-gray-500 mt-1">Vous êtes...</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setRole('cabinet')}
                  className="group w-full flex items-center gap-4 rounded-2xl border-2 border-gray-100 p-5 text-left hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0 group-hover:bg-blue-200 transition-colors">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Cabinet dentaire</div>
                    <div className="text-sm text-gray-500 mt-0.5">Je cherche des remplaçants</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-semibold text-blue-600">49€/mois</span>
                    <div className="text-xs text-gray-400">après 14j gratuits</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                </button>

                <button
                  onClick={() => setRole('remplacant')}
                  className="group w-full flex items-center gap-4 rounded-2xl border-2 border-gray-100 p-5 text-left hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center shrink-0 group-hover:bg-green-200 transition-colors">
                    <UserRound className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">Dentiste remplaçant</div>
                    <div className="text-sm text-gray-500 mt-0.5">Je propose mes services</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-semibold text-green-600">Gratuit</span>
                    <div className="text-xs text-gray-400">sans commission</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                </button>
              </div>

              <p className="text-center text-sm text-gray-400">
                Déjà un compte ?{' '}
                <Link href="/login" className="text-blue-600 hover:underline font-medium">
                  Se connecter
                </Link>
              </p>
            </>
          )}

          {/* Formulaire email/mot de passe */}
          {role && (
            <>
              <div>
                <button
                  onClick={() => setRole(null)}
                  className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-6"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Retour
                </button>

                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${role === 'cabinet' ? 'bg-blue-100' : 'bg-green-100'}`}>
                    {role === 'cabinet'
                      ? <Building2 className="w-5 h-5 text-blue-600" />
                      : <UserRound className="w-5 h-5 text-green-600" />
                    }
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">
                      {role === 'cabinet' ? 'Cabinet dentaire' : 'Dentiste remplaçant'}
                    </h1>
                    <p className="text-sm text-gray-400">
                      {role === 'cabinet' ? '14 jours gratuits, puis 49€/mois' : 'Accès 100% gratuit'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Avantages */}
              <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                {(role === 'cabinet' ? AVANTAGES_CABINET : AVANTAGES_REMPLACANT).map((a) => (
                  <div key={a} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                    {a}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-gray-700 font-medium">
                    Email professionnel
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="contact@cabinet-martin.fr"
                    className="h-11 rounded-xl border-gray-200 focus:border-blue-500"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-gray-700 font-medium">
                    Mot de passe
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="8 caractères minimum"
                    className="h-11 rounded-xl border-gray-200 focus:border-blue-500"
                    minLength={8}
                    required
                  />
                </div>

                {erreur && (
                  <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
                    {erreur}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 transition-colors"
                  disabled={loading}
                >
                  {loading ? 'Création en cours...' : 'Créer mon compte'}
                  {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
                </Button>

                <p className="text-center text-xs text-gray-400">
                  En créant un compte, vous acceptez nos{' '}
                  <a href="#" className="underline hover:text-gray-600">conditions d'utilisation</a>
                  {' '}et notre{' '}
                  <a href="#" className="underline hover:text-gray-600">politique de confidentialité</a>.
                </p>
              </form>

              <p className="text-center text-sm text-gray-400">
                Déjà un compte ?{' '}
                <Link href="/login" className="text-blue-600 hover:underline font-medium">
                  Se connecter
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
