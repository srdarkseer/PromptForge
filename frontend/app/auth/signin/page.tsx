"use client"

import { signIn, getProviders } from "next-auth/react"
import { useEffect, useState, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { Github, Mail } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard"
  const [providers, setProviders] = useState<any>(null)

  useEffect(() => {
    const loadProviders = async () => {
      try {
        // Try getProviders first
        const res = await getProviders()
        console.log("Loaded providers (getProviders):", res)
        if (res && (res.google || res.github)) {
          setProviders(res)
          return
        }
        
        // Fallback: fetch directly from API
        const apiRes = await fetch("/api/auth/providers")
        const apiData = await apiRes.json()
        console.log("Loaded providers (API):", apiData)
        setProviders(apiData)
      } catch (error) {
        console.error("Error loading providers:", error)
        // Try direct API fetch as fallback
        try {
          const apiRes = await fetch("/api/auth/providers")
          const apiData = await apiRes.json()
          console.log("Fallback - Loaded providers (API):", apiData)
          setProviders(apiData)
        } catch (apiError) {
          console.error("Error fetching from API:", apiError)
          setProviders({})
        }
      }
    }
    loadProviders()
  }, [])

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl })
  }

  const handleGithubSignIn = () => {
    signIn("github", { callbackUrl })
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-md space-y-8 rounded-lg border bg-card p-8 shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Welcome to PromptForge</h1>
          <p className="text-muted-foreground mt-2">
            Sign in to your account to continue
          </p>
        </div>

        <div className="space-y-4">
          {providers === null ? (
            <div className="text-center text-sm text-muted-foreground">
              <p>Loading providers...</p>
            </div>
          ) : (
            <>
              {providers?.google && (
                <Button
                  onClick={handleGoogleSignIn}
                  className="w-full"
                  size="lg"
                  variant="outline"
                >
                  <Mail className="mr-2 h-5 w-5" />
                  Continue with Google
                </Button>
              )}

              {providers?.github && (
                <Button
                  onClick={handleGithubSignIn}
                  className="w-full"
                  size="lg"
                  variant="outline"
                >
                  <Github className="mr-2 h-5 w-5" />
                  Continue with GitHub
                </Button>
              )}

              {!providers?.google && !providers?.github && (
                <div className="space-y-4">
                  <div className="text-center text-sm text-muted-foreground">
                    <p className="font-medium mb-2">No OAuth providers configured.</p>
                    <p className="mb-4">
                      To enable authentication, add the following to your <code className="bg-muted px-1 py-0.5 rounded text-xs">.env.local</code> file:
                    </p>
                    <div className="text-left bg-muted p-4 rounded-lg font-mono text-xs space-y-2">
                      <div>
                        <p className="text-muted-foreground mb-1">For Google OAuth:</p>
                        <p>GOOGLE_CLIENT_ID=your_google_client_id</p>
                        <p>GOOGLE_CLIENT_SECRET=your_google_client_secret</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">For GitHub OAuth:</p>
                        <p>GITHUB_CLIENT_ID=your_github_client_id</p>
                        <p>GITHUB_CLIENT_SECRET=your_github_client_secret</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Also required:</p>
                        <p>NEXTAUTH_URL=http://localhost:3000</p>
                        <p>NEXTAUTH_SECRET=your_secret_key_here</p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs">
                      After adding the variables, restart your development server.
                    </p>
                  </div>
                  
                  {providers?.credentials && (
                    <div className="pt-4 border-t">
                      <p className="text-sm font-medium mb-2 text-center">Or use credentials:</p>
                      <Button
                        onClick={() => signIn("credentials", { callbackUrl })}
                        className="w-full"
                        size="lg"
                        variant="outline"
                      >
                        <Mail className="mr-2 h-5 w-5" />
                        Sign in with Email
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="text-center text-sm">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground underline"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <SignInContent />
    </Suspense>
  )
}

