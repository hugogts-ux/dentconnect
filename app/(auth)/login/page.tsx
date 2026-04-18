'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import { Logo } from '@/components/ui/logo'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErreur(null)

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setErreur('Email ou mot de passe incorrect.')
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profile?.role === 'cabinet') {
      router.push('/cabinet/annonces')
    } else {
      router.push('/remplacant/annonces')
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* Panneau gauche */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 to-blue-900 text-white flex-col justify-between p-12">
        <Logo variant="white" size="md" />

        <div className="space-y-4">
          <h2 className="text-3xl font-bold leading-snug">
            Bon retour parmi nous.
          </h2>
          <p className="text-blue-200 text-lg">
            Des remplaçants disponibles partout en France, à portée de clic.
          </p>
        </div>

        <p className="text-blue-300 text-sm">© 2025 DentConnect</p>
      </div>

      {/* Panneau droit */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-16 xl:px-24 bg-white">

        {/* Logo mobile */}
        <div className="lg:hidden mb-10">
          <Logo size="md" />
        </div>

        <div className="max-w-md w-full mx-auto space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Connexion</h1>
            <p className="text-gray-500 mt-1">Accédez à votre espace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="vous@exemple.fr"
                className="h-11 rounded-xl border-gray-200 focus:border-blue-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-gray-700 font-medium">Mot de passe</Label>
                <a href="#" className="text-xs text-blue-600 hover:underline">Mot de passe oublié ?</a>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 rounded-xl border-gray-200 focus:border-blue-500"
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
              {loading ? 'Connexion...' : 'Se connecter'}
              {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-400">
            Pas encore de compte ?{' '}
            <Link href="/register" className="text-blue-600 hover:underline font-medium">
              S&apos;inscrire gratuitement
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
