import Stripe from 'stripe'

// Client Stripe serveur (pour créer des sessions de paiement, etc.)
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-03-25.dahlia',
})

// Prix de l'abonnement cabinet (à créer dans le dashboard Stripe)
export const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID!

// URL de retour après paiement
export const STRIPE_SUCCESS_URL = `${process.env.NEXT_PUBLIC_APP_URL}/cabinet/abonnement?success=true`
export const STRIPE_CANCEL_URL = `${process.env.NEXT_PUBLIC_APP_URL}/cabinet/abonnement?canceled=true`
