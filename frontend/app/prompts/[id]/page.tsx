"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { promptsApi, testRunsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Play, Save, Loader2 } from "lucide-react"

interface Prompt {
  id: string
  title: string
  description?: string
  content: any
  version: number
  createdAt: string
  updatedAt: string
}

interface TestRun {
  id: string
  status: string
  output?: any
  metrics?: any
  error?: string
  createdAt: string
}

export default function PromptDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testInput, setTestInput] = useState("")
  const [testRun, setTestRun] = useState<TestRun | null>(null)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    loadPrompt()
    
    // Cleanup polling interval on unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [params.id])

  const loadPrompt = async () => {
    try {
      setLoading(true)
      const response = await promptsApi.getById(params.id as string)
      setPrompt(response.data)
      if (response.data.content?.template) {
        setTestInput("")
      }
    } catch (error) {
      console.error("Error loading prompt:", error)
      alert("Failed to load prompt")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!prompt) return
    setSaving(true)

    try {
      await promptsApi.update(params.id as string, {
        title: prompt.title,
        description: prompt.description,
        content: prompt.content,
        // userId is optional - backend will use existing user
      })
      alert("Prompt updated successfully!")
      loadPrompt()
    } catch (error) {
      console.error("Error updating prompt:", error)
      alert("Failed to update prompt")
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    if (!prompt || !testInput.trim()) {
      alert("Please enter test input")
      return
    }

    // Stop any existing polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }

    setTesting(true)
    setTestRun(null) // Clear previous test run
    try {
      const response = await testRunsApi.create({
        promptId: prompt.id,
        // userId is optional - backend will create default user if needed
        input: { text: testInput },
      })

      // Poll for results
      const testRunId = response.data.id
      pollTestRun(testRunId)
    } catch (error) {
      console.error("Error creating test run:", error)
      alert("Failed to create test run")
      setTesting(false)
    }
  }

  const pollTestRun = async (testRunId: string) => {
    // Clear any existing polling interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }

    const maxAttempts = 30
    let attempts = 0

    const interval = setInterval(async () => {
      attempts++
      try {
        const response = await testRunsApi.getById(testRunId)
        const run = response.data

        if (run.status === "COMPLETED" || run.status === "FAILED" || run.status === "CANCELLED") {
          clearInterval(interval)
          pollingIntervalRef.current = null
          setTestRun(run)
          setTesting(false)
        } else if (attempts >= maxAttempts) {
          clearInterval(interval)
          pollingIntervalRef.current = null
          setTesting(false)
          setTestRun(run) // Show current status even if incomplete
          alert("Test run is taking too long. Please check later.")
        }
      } catch (error) {
        console.error("Error polling test run:", error)
        // Stop polling on error
        if (attempts >= 5) {
          clearInterval(interval)
          pollingIntervalRef.current = null
          setTesting(false)
        }
      }
    }, 3000) // Increased to 3 seconds to reduce load

    pollingIntervalRef.current = interval
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    )
  }

  if (!prompt) {
    return (
      <div className="p-8">
        <p>Prompt not found</p>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left: Edit Prompt */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{prompt.title}</h1>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm text-muted-foreground">
                Version {prompt.version}
              </span>
              <span className="text-sm text-muted-foreground">
                Updated {new Date(prompt.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={prompt.title}
                onChange={(e) =>
                  setPrompt({ ...prompt, title: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={prompt.description || ""}
                onChange={(e) =>
                  setPrompt({ ...prompt, description: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="template">Prompt Template</Label>
              <Textarea
                id="template"
                value={prompt.content?.template || ""}
                onChange={(e) =>
                  setPrompt({
                    ...prompt,
                    content: { ...prompt.content, template: e.target.value },
                  })
                }
                rows={12}
                className="font-mono text-sm"
              />
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Right: Test Prompt */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-4">Test Prompt</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="test-input">Test Input</Label>
                <Textarea
                  id="test-input"
                  placeholder="Enter input data for testing..."
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  rows={6}
                />
              </div>
              <Button
                onClick={handleTest}
                disabled={testing || !testInput.trim()}
                className="w-full"
              >
                {testing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running Test...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Run Test
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Test Results */}
          {testRun && (
            <div className="border rounded-lg p-4 space-y-4">
              <h3 className="font-semibold">Test Results</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <span
                    className={`text-sm font-medium ${
                      testRun.status === "COMPLETED"
                        ? "text-green-600"
                        : testRun.status === "FAILED"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {testRun.status}
                  </span>
                </div>
                {testRun.output && (
                  <div>
                    <span className="text-sm text-muted-foreground">Output:</span>
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <pre className="text-sm whitespace-pre-wrap">
                        {JSON.stringify(testRun.output, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
                {testRun.metrics && (
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {testRun.metrics.latency && (
                      <div>
                        <span className="text-muted-foreground">Latency: </span>
                        <span>{testRun.metrics.latency}ms</span>
                      </div>
                    )}
                    {testRun.metrics.cost && (
                      <div>
                        <span className="text-muted-foreground">Cost: </span>
                        <span>${testRun.metrics.cost.toFixed(6)}</span>
                      </div>
                    )}
                  </div>
                )}
                {testRun.error && (
                  <div className="p-3 bg-destructive/10 rounded-md">
                    <p className="text-sm text-destructive">{testRun.error}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

