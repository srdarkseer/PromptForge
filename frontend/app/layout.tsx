import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Sidebar from "@/components/layout/Sidebar"
import SessionProvider from "@/components/providers/SessionProvider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PromptForge — Visual Prompt Engineering & Testing Platform",
  description: "Create, version, and test LLM prompts visually",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <Sidebar />
          <main className="lg:ml-64 min-h-screen bg-background">
            {children}
          </main>
        </SessionProvider>
      </body>
    </html>
  )
}
