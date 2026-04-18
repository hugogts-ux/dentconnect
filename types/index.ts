// ============================================================
// TYPES DENTCONNECT
// Ce fichier décrit la forme de toutes les données de l'app.
// Pense à ça comme le "dictionnaire" de ton projet.
// ============================================================

// Type d'utilisateur : cabinet ou remplaçant
export type UserRole = 'cabinet' | 'remplacant'

// ---- CABINET DENTAIRE ----
export interface Cabinet {
  id: string
  user_id: string        // lien avec l'auth Supabase
  nom: string            // ex: "Cabinet Dr. Martin"
  adresse: string
  ville: string
  code_postal: string
  telephone: string
  description?: string
  // Abonnement Stripe
  stripe_customer_id?: string
  stripe_subscription_id?: string
  abonnement_actif: boolean
  abonnement_fin?: string  // date de fin (ISO)
  created_at: string
}

// ---- DENTISTE REMPLACANT ----
export interface Remplacant {
  id: string
  user_id: string        // lien avec l'auth Supabase
  prenom: string
  nom: string
  telephone: string
  email: string
  ville_principale: string
  rayon_km: number       // ex: 50 → accepte des missions à 50km
  specialites: Specialite[]
  disponibilites: Disponibilite[]
  rpps?: string          // numéro RPPS (identifiant dentiste)
  bio?: string
  visible: boolean       // peut se masquer des recherches
  created_at: string
}

// ---- ANNONCE ----
export interface Annonce {
  id: string
  cabinet_id: string
  titre: string
  description: string
  ville: string
  code_postal: string
  date_debut: string     // ISO date
  date_fin: string       // ISO date
  type_remplacement: TypeRemplacement
  specialites: Specialite[]
  retrocession: number   // % ex: 60
  statut: StatutAnnonce
  created_at: string
  // Données jointes (pour l'affichage)
  cabinet?: Cabinet
}

// ---- MESSAGE ----
export interface Message {
  id: string
  annonce_id: string
  expediteur_id: string  // user_id
  destinataire_id: string
  contenu: string
  lu: boolean
  created_at: string
}

// ---- ENUMS (listes de valeurs fixes) ----

export type Specialite =
  | 'omnipratique'
  | 'implantologie'
  | 'orthodontie'
  | 'pedodontie'
  | 'chirurgie_orale'
  | 'endodontie'
  | 'parodontologie'

export type TypeRemplacement =
  | 'ponctuel'    // quelques jours
  | 'regulier'    // hebdomadaire
  | 'long'        // plusieurs semaines

export type StatutAnnonce =
  | 'active'
  | 'pourvue'     // remplaçant trouvé
  | 'expiree'
  | 'brouillon'

// ---- DISPONIBILITE ----
export interface Disponibilite {
  date_debut: string   // ISO date
  date_fin: string     // ISO date
}

// ---- LABELS POUR L'AFFICHAGE ----
export const SPECIALITE_LABELS: Record<Specialite, string> = {
  omnipratique: 'Omnipratique',
  implantologie: 'Implantologie',
  orthodontie: 'Orthodontie',
  pedodontie: 'Pédodontie',
  chirurgie_orale: 'Chirurgie orale',
  endodontie: 'Endodontie',
  parodontologie: 'Parodontologie',
}

export const TYPE_REMPLACEMENT_LABELS: Record<TypeRemplacement, string> = {
  ponctuel: 'Ponctuel (quelques jours)',
  regulier: 'Régulier (hebdomadaire)',
  long: 'Long terme (plusieurs semaines)',
}

export const STATUT_ANNONCE_LABELS: Record<StatutAnnonce, string> = {
  active: 'Active',
  pourvue: 'Pourvue',
  expiree: 'Expirée',
  brouillon: 'Brouillon',
}
