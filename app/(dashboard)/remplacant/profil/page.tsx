'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CheckCircle2, Save, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { SPECIALITE_LABELS, type Specialite } from '@/types'

export default function RemplacantProfilPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [sauvegarde, setSauvegarde] = useState(false)
  const [form, setForm] = useState({
    prenom: '', nom: '', telephone: '',
    ville_principale: '', rayon_km: '50',
    specialites: ['omnipratique'] as string[],
    rpps: '', bio: '', visible: true,
  })

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('remplacants').select('*').eq('user_id', user.id).single()
      if (data) setForm({
        prenom: data.prenom ?? '',
        nom: data.nom ?? '',
        telephone: data.telephone ?? '',
        ville_principale: data.ville_principale ?? '',
        rayon_km: String(data.rayon_km ?? 50),
        specialites: data.specialites ?? ['omnipratique'],
        rpps: data.rpps ?? '',
        bio: data.bio ?? '',
        visible: data.visible ?? true,
      })
    }
    load()
  }, [])

  function set(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function toggleSpecialite(s: string) {
    setForm(f => ({
      ...f,
      specialites: f.specialites.includes(s)
        ? f.specialites.filter(x => x !== s)
        : [...f.specialites, s],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('remplacants').upsert({
      user_id: user.id,
      prenom: form.prenom,
      nom: form.nom,
      telephone: form.telephone,
      ville_principale: form.ville_principale,
      rayon_km: parseInt(form.rayon_km),
      specialites: form.specialites,
      rpps: form.rpps || null,
      bio: form.bio || null,
      visible: form.visible,
    }, { onConflict: 'user_id' })

    toast.success('Profil sauvegardé !', {
      description: 'Vous êtes maintenant visible par les cabinets.',
    })
    setSauvegarde(true)
    setLoading(false)
    setTimeout(() => setSauvegarde(false), 3000)
  }

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="bg-white border-b border-gray-100 px-8 py-4 sticky top-0 z-10 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Mon profil</h1>
          <p className="text-sm text-gray-400">Visible par tous les cabinets abonnés</p>
        </div>
        <button
          onClick={() => set('visible', !form.visible)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all border ${
            form.visible
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-gray-50 text-gray-400 border-gray-200'
          }`}
        >
          {form.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {form.visible ? 'Profil visible' : 'Profil masqué'}
        </button>
      </div>

      <div className="px-8 py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Identité */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Identité</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Prénom</Label>
                <Input value={form.prenom} onChange={e => set('prenom', e.target.value)}
                  placeholder="Jean" className="h-11 rounded-xl border-gray-200" required />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Nom</Label>
                <Input value={form.nom} onChange={e => set('nom', e.target.value)}
                  placeholder="Martin" className="h-11 rounded-xl border-gray-200" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">Téléphone</Label>
                <Input value={form.telephone} onChange={e => set('telephone', e.target.value)}
                  placeholder="06 12 34 56 78" className="h-11 rounded-xl border-gray-200" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">N° RPPS <span className="text-gray-400 font-normal">(optionnel)</span></Label>
                <Input value={form.rpps} onChange={e => set('rpps', e.target.value)}
                  placeholder="10 chiffres" className="h-11 rounded-xl border-gray-200" />
              </div>
            </div>
          </div>

          {/* Zone géographique */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Zone d'intervention</h2>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">Ville principale</Label>
              <Input value={form.ville_principale} onChange={e => set('ville_principale', e.target.value)}
                placeholder="Lyon" className="h-11 rounded-xl border-gray-200" required />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium">
                Rayon d'intervention : <span className="text-blue-600">{form.rayon_km} km</span>
              </Label>
              <input type="range" min={10} max={200} step={10}
                value={form.rayon_km}
                onChange={e => set('rayon_km', e.target.value)}
                className="w-full accent-blue-600" />
              <div className="flex justify-between text-xs text-gray-400">
                <span>10 km</span><span>100 km</span><span>200 km</span>
              </div>
            </div>
          </div>

          {/* Spécialités */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Spécialités</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SPECIALITE_LABELS).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => toggleSpecialite(val)}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all border-2 ${
                    form.specialites.includes(val)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-100 text-gray-500 hover:border-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Présentation <span className="text-gray-400 font-normal text-sm">(optionnel)</span></h2>
            <Textarea value={form.bio} onChange={e => set('bio', e.target.value)}
              placeholder="Présentez-vous : expérience, équipements maîtrisés, disponibilités régulières..."
              className="rounded-xl border-gray-200 resize-none" rows={4} />
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-base font-semibold gap-2"
            disabled={loading}
          >
            {sauvegarde
              ? <><CheckCircle2 className="w-4 h-4" /> Profil sauvegardé !</>
              : <><Save className="w-4 h-4" />{loading ? 'Sauvegarde...' : 'Sauvegarder mon profil'}</>
            }
          </Button>
        </form>
      </div>
    </div>
  )
}
