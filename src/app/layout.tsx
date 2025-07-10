"use server"

import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"]
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"]
})

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: {
      default: "Início | Ambisis CRUD",
      template: "%s | Ambisis CRUD"
    },
    description: "Uma aplicação CRUD simples construída com Next.js e TypeScript para gerenciar empresas e licenças ambientais.",
    authors: [
      {
        name: "Mikael Thiede",
        url: new URL("https://github.com/MikaelMaster")
      }
    ]
  }
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <main>
          {children}
        </main>
      </body>
    </html>
  )
}