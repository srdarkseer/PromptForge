"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { testRunsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Loader2, ExternalLink, RefreshCw, Filter, CheckCircle2, XCircle, Clock, Play, TestTube } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface TestRun {
  id: string
  status: string
  prompt: {
    id: string
    title: string
  }
  input: any
  output?: any
  metrics?: {
    latency?: number
    cost?: number
    quality?: number
    similarity?: number
  }
  error?: string
  createdAt: string
  completedAt?: string
}

export default function TestRunsPage() {
  const router = useRouter()
  const [testRuns, setTestRuns] = useState<TestRun[]>([])
  const [filteredRuns, setFilteredRuns] = useState<TestRun[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    loadTestRuns()
  }, [])

  useEffect(() => {
    filterRuns()
  }, [statusFilter, searchQuery, testRuns])

  const loadTestRuns = async () => {
    try {
      setLoading(true)
      const response = await testRunsApi.getAll()
      setTestRuns(response.data)
      setFilteredRuns(response.data)
    } catch (error) {
      console.error("Error loading test runs:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterRuns = () => {
    let filtered = testRuns

    if (statusFilter !== "all") {
      filtered = filtered.filter((run) => run.status === statusFilter)
    }

    if (searchQuery.trim() !== "") {
      filtered = filtered.filter((run) =>
        run.prompt.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredRuns(filtered)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle2 className="h-4 w-4" />
      case "FAILED":
        return <XCircle className="h-4 w-4" />
      case "RUNNING":
        return <Loader2 className="h-4 w-4 animate-spin" />
      case "PENDING":
        return <Clock className="h-4 w-4" />
      default:
        return <Play className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-50 text-green-700 border-green-200"
      case "FAILED":
        return "bg-red-50 text-red-700 border-red-200"
      case "RUNNING":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "PENDING":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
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
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Test Runs</h1>
          <p className="text-muted-foreground mt-1">
            View and analyze your test execution results
          </p>
        </div>
        <Button onClick={loadTestRuns} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Input
            placeholder="Search by prompt name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          {["all", "COMPLETED", "FAILED", "PENDING", "RUNNING"].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              <Filter className="mr-2 h-4 w-4" />
              {status === "all" ? "All" : status}
            </Button>
          ))}
        </div>
      </div>

      {/* Test Runs List */}
      {filteredRuns.length > 0 ? (
        <div className="space-y-4">
          {filteredRuns.map((run) => (
            <div
              key={run.id}
              className={cn(
                "rounded-lg border bg-card p-6 shadow-sm",
                "hover:shadow-md transition-shadow cursor-pointer",
                "hover:border-primary/50"
              )}
              onClick={() => router.push(`/prompts/${run.prompt.id}`)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">
                      {run.prompt.title}
                    </h3>
                    <Badge
                      variant="outline"
                      className={cn(
                        "flex items-center gap-1",
                        getStatusColor(run.status)
                      )}
                    >
                      {getStatusIcon(run.status)}
                      {run.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {new Date(run.createdAt).toLocaleString()}
                    {run.completedAt &&
                      ` • Completed: ${new Date(run.completedAt).toLocaleString()}`}
                  </p>
                </div>
              </div>

              {/* Metrics */}
              {run.metrics && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-muted/50 rounded-lg">
                  {run.metrics.latency && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Latency</p>
                      <p className="text-sm font-semibold">{run.metrics.latency}ms</p>
                    </div>
                  )}
                  {run.metrics.cost !== undefined && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Cost</p>
                      <p className="text-sm font-semibold">
                        ${run.metrics.cost.toFixed(6)}
                      </p>
                    </div>
                  )}
                  {run.metrics.quality !== undefined && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Quality</p>
                      <p className="text-sm font-semibold">
                        {(run.metrics.quality * 100).toFixed(1)}%
                      </p>
                    </div>
                  )}
                  {run.metrics.similarity !== undefined && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Similarity</p>
                      <p className="text-sm font-semibold">
                        {(run.metrics.similarity * 100).toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Output Preview */}
              {run.output && (
                <div className="mb-4 p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm font-medium mb-2">Output Preview:</p>
                  <div className="text-sm text-muted-foreground line-clamp-2">
                    {typeof run.output === "string"
                      ? run.output
                      : typeof run.output === "object" && run.output.content
                      ? run.output.content
                      : JSON.stringify(run.output, null, 2)}
                  </div>
                </div>
              )}

              {/* Error */}
              {run.error && (
                <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm font-medium text-destructive mb-1">Error:</p>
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
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <TestTube className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg font-medium mb-2">
            {searchQuery || statusFilter !== "all"
              ? "No test runs found"
              : "No test runs yet"}
          </p>
          <p className="text-muted-foreground">
            {searchQuery || statusFilter !== "all"
              ? "Try adjusting your filters"
              : "Test a prompt to see results here"}
          </p>
        </div>
      )}
    </div>
  )
}
