/**
 * Crée deux comptes de test dans Supabase
 * Usage : npx tsx --env-file=.env.local scripts/create-test-users.ts
 */
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function createUser(email: string, password: string, role: string) {
  // Crée l'utilisateur
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // pas besoin de confirmer l'email
    user_metadata: { role },
  })

  if (error) {
    console.error(`❌ ${email} :`, error.message)
    return
  }

  console.log(`✅ ${role.toUpperCase()} créé : ${email}`)
}

async function main() {
  console.log('Création des comptes de test...\n')
  await createUser('cabinet@test.fr', 'Test1234!', 'cabinet')
  await createUser('remplacant@test.fr', 'Test1234!', 'remplacant')
  console.log('\nMot de passe pour les deux : Test1234!')
}

main()
