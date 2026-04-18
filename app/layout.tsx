import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "DentConnect — La plateforme de remplacement dentaire",
  description: "Trouvez des dentistes remplaçants ou des cabinets en France. Simple, rapide, fiable.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background">
        {children}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  )
}
