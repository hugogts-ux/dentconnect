/**
 * SCRIPT D'IMPORT RPPS
 * --------------------
 * Ce script télécharge le fichier officiel des professionnels de santé
 * depuis data.gouv.fr, filtre les chirurgiens-dentistes (code 40),
 * et les importe dans ta table Supabase.
 *
 * Usage :
 *   npx tsx scripts/import-rpps.ts
 *
 * À relancer une fois par mois pour rester à jour.
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import * as readline from 'readline'

// ---- CONFIG ----
// Le fichier RPPS est un CSV séparé par | d'environ 500 Mo
// On filtre uniquement les chirurgiens-dentistes (code profession = 40)
const RPPS_URL = 'https://www.data.gouv.fr/fr/datasets/r/40da8bb0-1b2c-4756-9efe-a73e9d8ee4c8'
const CODE_DENTISTE = '40'
const BATCH_SIZE = 500   // on insère 500 lignes à la fois pour ne pas surcharger
const TMP_FILE = '/tmp/rpps_extract.csv'

// ---- SUPABASE ----
// Ces variables sont lues depuis .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!  // clé admin, pas anon

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables SUPABASE manquantes dans .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// ---- TYPES ----
interface LigneDentiste {
  rpps: string
  nom: string
  prenom: string | null
  raison_sociale: string | null
  adresse: string | null
  code_postal: string | null
  ville: string | null
  departement: string | null
}

// ---- HELPERS ----
function capitaliser(str: string): string {
  if (!str) return ''
  return str
    .toLowerCase()
    .split(' ')
    .map(mot => mot.charAt(0).toUpperCase() + mot.slice(1))
    .join(' ')
}

function extraireDepartement(cp: string): string {
  if (!cp || cp.length < 2) return ''
  // DOM-TOM : 971, 972, 973, 974, 976
  if (cp.startsWith('97')) return cp.substring(0, 3)
  return cp.substring(0, 2)
}

// ---- TÉLÉCHARGEMENT ----
async function telecharger(): Promise<void> {
  if (fs.existsSync(TMP_FILE)) {
    console.log('📁 Fichier déjà présent, skip du téléchargement.')
    return
  }

  console.log('⬇️  Téléchargement du fichier RPPS...')
  console.log('   (fichier ~500 Mo, quelques minutes selon ta connexion)')

  const response = await fetch(RPPS_URL)
  if (!response.ok) {
    throw new Error(`Échec du téléchargement : ${response.status} ${response.statusText}`)
  }

  const fileStream = fs.createWriteStream(TMP_FILE)
  const reader = response.body!.getReader()

  let telecharge = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    fileStream.write(Buffer.from(value))
    telecharge += value.length
    if (telecharge % (10 * 1024 * 1024) < value.length) {
      console.log(`   ${Math.round(telecharge / 1024 / 1024)} Mo téléchargés...`)
    }
  }

  await new Promise<void>((resolve, reject) => {
    fileStream.end()
    fileStream.on('finish', resolve)
    fileStream.on('error', reject)
  })

  console.log('✅ Téléchargement terminé.')
}

// ---- PARSING & IMPORT ----
async function importerDentistes(): Promise<void> {
  console.log('🦷 Filtrage des chirurgiens-dentistes...')

  const fileStream = fs.createReadStream(TMP_FILE, { encoding: 'latin1' }) // le RPPS est en ISO-8859-1
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity })

  let headers: string[] = []
  let batch: LigneDentiste[] = []
  let total = 0
  let lignesLues = 0
  let isFirstLine = true

  // Colonnes attendues dans le fichier RPPS (noms exacts)
  // Le fichier utilise le séparateur |
  const COL = {
    rpps:           'Identifiant_PP',
    nom:            'Nom_d_exercice',
    prenom:         'Prénom_d_exercice',
    profession:     'Code_profession_de_santé',
    raison:         'Raison_sociale_site',
    numVoie:        'Numéro_Voie_site',
    typeVoie:       'Type_voie_site',
    libelleVoie:    'Libellé_voie_site',
    cp:             'Code_postal_site',
    ville:          'Libellé_commune_site',
  }

  const insererBatch = async (data: LigneDentiste[]) => {
    const { error } = await supabase
      .from('rpps_dentistes')
      .upsert(data, { onConflict: 'rpps' })

    if (error) {
      console.error('❌ Erreur insertion batch :', error.message)
    } else {
      total += data.length
      process.stdout.write(`\r   ${total} dentistes importés...`)
    }
  }

  for await (const line of rl) {
    lignesLues++

    if (isFirstLine) {
      // La première ligne contient les noms de colonnes
      headers = line.split('|').map(h => h.trim().replace(/^"/, '').replace(/"$/, ''))
      isFirstLine = false
      continue
    }

    const cols = line.split('|')
    const get = (nom: string) => {
      const idx = headers.indexOf(nom)
      return idx >= 0 ? (cols[idx] || '').trim().replace(/^"/, '').replace(/"$/, '') : ''
    }

    // Filtre : uniquement les chirurgiens-dentistes
    if (get(COL.profession) !== CODE_DENTISTE) continue

    const cp = get(COL.cp)
    const adresse = [get(COL.numVoie), get(COL.typeVoie), get(COL.libelleVoie)]
      .filter(Boolean)
      .join(' ')

    batch.push({
      rpps:          get(COL.rpps),
      nom:           capitaliser(get(COL.nom)),
      prenom:        capitaliser(get(COL.prenom)) || null,
      raison_sociale: capitaliser(get(COL.raison)) || null,
      adresse:       capitaliser(adresse) || null,
      code_postal:   cp || null,
      ville:         capitaliser(get(COL.ville)) || null,
      departement:   cp ? extraireDepartement(cp) : null,
    })

    if (batch.length >= BATCH_SIZE) {
      await insererBatch(batch)
      batch = []
    }
  }

  // Dernier batch
  if (batch.length > 0) {
    await insererBatch(batch)
  }

  console.log(`\n✅ Import terminé : ${total} dentistes en base.`)
  console.log(`   (${lignesLues} lignes lues au total dans le fichier)`)
}

// ---- MAIN ----
async function main() {
  console.log('=== IMPORT RPPS — DentConnect ===\n')

  try {
    await telecharger()
    await importerDentistes()

    // Nettoyage du fichier temporaire
    fs.unlinkSync(TMP_FILE)
    console.log('\n🧹 Fichier temporaire supprimé.')
    console.log('\n🎉 La table rpps_dentistes est prête !')
  } catch (err) {
    console.error('\n❌ Erreur :', err)
    process.exit(1)
  }
}

main()
