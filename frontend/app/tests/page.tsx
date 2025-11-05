"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { testRunsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Loader2, ExternalLink } from "lucide-react"

interface TestRun {
  id: string
  status: string
  prompt: {
    id: string
    title: string
  }
  input: any
  output?: any
  metrics?: any
  error?: string
  createdAt: string
  completedAt?: string
}

export default function TestRunsPage() {
  const router = useRouter()
  const [testRuns, setTestRuns] = useState<TestRun[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTestRuns()
  }, [])

  const loadTestRuns = async () => {
    try {
      setLoading(true)
      const response = await testRunsApi.getAll()
      setTestRuns(response.data)
    } catch (error) {
      console.error("Error loading test runs:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "text-green-600 bg-green-50"
      case "FAILED":
        return "text-red-600 bg-red-50"
      case "RUNNING":
        return "text-blue-600 bg-blue-50"
      case "PENDING":
        return "text-yellow-600 bg-yellow-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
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

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Test Runs</h1>
        <Button onClick={loadTestRuns} variant="outline">
          Refresh
        </Button>
      </div>

      <div className="space-y-4">
        {testRuns.map((run) => (
          <div
            key={run.id}
            className="border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => router.push(`/prompts/${run.prompt.id}`)}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-semibold text-lg mb-1">
                  {run.prompt.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {new Date(run.createdAt).toLocaleString()}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  run.status
                )}`}
              >
                {run.status}
              </span>
            </div>

            {run.output && (
              <div className="mb-4">
                <p className="text-sm font-medium mb-2">Output:</p>
                <div className="p-3 bg-muted rounded-md">
                  <pre className="text-sm whitespace-pre-wrap">
                    {typeof run.output === "string"
                      ? run.output
                      : JSON.stringify(run.output, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {run.metrics && (
              <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                {run.metrics.latency && (
                  <div>
                    <span className="text-muted-foreground">Latency: </span>
                    <span className="font-medium">{run.metrics.latency}ms</span>
                  </div>
                )}
                {run.metrics.cost && (
                  <div>
                    <span className="text-muted-foreground">Cost: </span>
                    <span className="font-medium">
                      ${run.metrics.cost.toFixed(6)}
                    </span>
                  </div>
                )}
                {run.metrics.quality && (
                  <div>
                    <span className="text-muted-foreground">Quality: </span>
                    <span className="font-medium">
                      {(run.metrics.quality * 100).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            )}

            {run.error && (
              <div className="p-3 bg-destructive/10 rounded-md mb-4">
                <p className="text-sm text-destructive">{run.error}</p>
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                router.push(`/prompts/${run.prompt.id}`)
              }}
            >
              View Prompt
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {testRuns.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No test runs yet. Test a prompt to see results here.</p>
        </div>
      )}
    </div>
  )
}

