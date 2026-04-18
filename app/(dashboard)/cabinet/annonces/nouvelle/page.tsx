'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function NouvelleAnnoncePage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  const [form, setForm] = useState({
    titre: '',
    description: '',
    ville: '',
    code_postal: '',
    date_debut: '',
    date_fin: '',
    type_remplacement: 'ponctuel',
    retrocession: '60',
    specialites: ['omnipratique'],
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErreur(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data: cabinet } = await supabase
      .from('cabinets').select('id').eq('user_id', user.id).single()

    if (!cabinet) {
      setErreur('Profil cabinet introuvable. Complétez votre profil d\'abord.')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('annonces').insert({
      cabinet_id: cabinet.id,
      titre: form.titre,
      description: form.description,
      ville: form.ville,
      code_postal: form.code_postal,
      date_debut: form.date_debut,
      date_fin: form.date_fin,
      type_remplacement: form.type_remplacement,
      retrocession: parseInt(form.retrocession),
      specialites: form.specialites,
      statut: 'active',
    })

    if (error) {
      setErreur('Erreur lors de la publication. Réessayez.')
      setLoading(false)
      return
    }

    toast.success('Annonce publiée !', {
      description: 'Elle est maintenant visible par les remplaçants.',
    })
    router.push('/cabinet/annonces')
  }

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="bg-white border-b border-gray-100 px-8 py-4 sticky top-0 z-10 flex items-center gap-4">
        <Link href="/cabinet/annonces">
          <button className="p-2 rounded-xl hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4 text-gray-400" />
          </button>
        </Link>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Nouvelle annonce</h1>
          <p className="text-sm text-gray-400">Publiez un remplacement en 2 minutes</p>
        </div>
      </div>

      <div className="px-8 py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Titre */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Informations générales</h2>

            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">Titre de l'annonce</Label>
              <Input
                value={form.titre}
                onChange={e => set('titre', e.target.value)}
                placeholder="Ex: Remplacement omnipratique juillet — Lyon 6e"
                className="h-11 rounded-xl border-gray-200"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">Description <span className="text-gray-400 font-normal">(optionnel)</span></Label>
              <Textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Précisez l'environnement du cabinet, le type de patientèle, le matériel disponible..."
                className="rounded-xl border-gray-200 resize-none"
                rows={3}
              />
            </div>
          </div>

          {/* Localisation */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Localisation</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Ville</Label>
                <Input
                  value={form.ville}
                  onChange={e => set('ville', e.target.value)}
                  placeholder="Lyon"
                  className="h-11 rounded-xl border-gray-200"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Code postal</Label>
                <Input
                  value={form.code_postal}
                  onChange={e => set('code_postal', e.target.value)}
                  placeholder="69006"
                  className="h-11 rounded-xl border-gray-200"
                  maxLength={5}
                  required
                />
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Dates</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Date de début</Label>
                <Input
                  type="date"
                  value={form.date_debut}
                  onChange={e => set('date_debut', e.target.value)}
                  className="h-11 rounded-xl border-gray-200"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Date de fin</Label>
                <Input
                  type="date"
                  value={form.date_fin}
                  onChange={e => set('date_fin', e.target.value)}
                  className="h-11 rounded-xl border-gray-200"
                  required
                />
              </div>
            </div>
          </div>

          {/* Type + rétrocession */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Conditions</h2>

            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">Type de remplacement</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: 'ponctuel', label: 'Ponctuel', desc: 'Quelques jours' },
                  { val: 'regulier', label: 'Régulier', desc: 'Hebdomadaire' },
                  { val: 'long',     label: 'Long terme', desc: 'Plusieurs semaines' },
                ].map(t => (
                  <button
                    key={t.val}
                    type="button"
                    onClick={() => set('type_remplacement', t.val)}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      form.type_remplacement === t.val
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="font-medium text-sm text-gray-900">{t.label}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">
                Taux de rétrocession : <span className="text-blue-600">{form.retrocession}%</span>
              </Label>
              <input
                type="range"
                min={40} max={80} step={5}
                value={form.retrocession}
                onChange={e => set('retrocession', e.target.value)}
                className="w-full accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>40%</span><span>60%</span><span>80%</span>
              </div>
            </div>
          </div>

          {erreur && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">{erreur}</div>
          )}

          <Button
            type="submit"
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-base font-semibold gap-2"
            disabled={loading}
          >
            {loading ? 'Publication...' : 'Publier l\'annonce'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  )
}
