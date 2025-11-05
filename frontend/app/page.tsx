"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, TestTube, GitBranch } from "lucide-react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const handleGetStarted = () => {
    router.push("/auth/signin")
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            PromptForge
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Visual Prompt Engineering & Testing Platform
          </p>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Create, version, and test LLM prompts visually — like Postman, but for prompts.
          </p>
          <div className="flex gap-4 justify-center">
            {status === "loading" ? (
              <Button size="lg" disabled>
                Loading...
              </Button>
            ) : session ? (
              <Link href="/prompts">
                <Button size="lg" variant="outline">
                  Browse Prompts
                </Button>
              </Link>
            ) : (
              <Button size="lg" className="gap-2" onClick={handleGetStarted}>
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <div className="border rounded-lg p-6">
            <Sparkles className="h-8 w-8 mb-4 text-primary" />
            <h3 className="font-semibold text-lg mb-2">Visual Builder</h3>
            <p className="text-sm text-muted-foreground">
              Create prompts with a drag-and-drop interface. Build complex prompt pipelines visually.
            </p>
          </div>
          <div className="border rounded-lg p-6">
            <TestTube className="h-8 w-8 mb-4 text-primary" />
            <h3 className="font-semibold text-lg mb-2">Test & Evaluate</h3>
            <p className="text-sm text-muted-foreground">
              Test your prompts with multiple LLM providers. Get metrics on latency, cost, and quality.
            </p>
          </div>
          <div className="border rounded-lg p-6">
            <GitBranch className="h-8 w-8 mb-4 text-primary" />
            <h3 className="font-semibold text-lg mb-2">Version Control</h3>
            <p className="text-sm text-muted-foreground">
              Track changes and versions of your prompts. Compare different iterations easily.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
