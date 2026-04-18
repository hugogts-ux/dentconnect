import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY!)

// Email expéditeur (à vérifier dans Resend une fois le domaine configuré)
export const FROM_EMAIL = 'DentConnect <noreply@dentconnect.fr>'
