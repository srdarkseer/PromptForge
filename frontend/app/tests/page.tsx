"use client"

import { useEffect, useState } from "react"
import { testRunsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Loader2, RefreshCw, Filter, CheckCircle2, XCircle, Clock, Play, TestTube } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  SideDrawer,
  SideDrawerContent,
  SideDrawerHeader,
  SideDrawerTitle,
  SideDrawerDescription,
  SideDrawerBody,
  SideDrawerFooter,
  SideDrawerClose,
} from "@/components/ui/side-drawer"
import TestRunDetails from "@/components/test-run/TestRunDetails"
import TestRunDialog from "@/components/test-run/TestRunDialog"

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
  const [testRuns, setTestRuns] = useState<TestRun[]>([])
  const [filteredRuns, setFilteredRuns] = useState<TestRun[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRun, setSelectedRun] = useState<TestRun | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [testDialogOpen, setTestDialogOpen] = useState(false)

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

  const handleRunClick = (run: TestRun) => {
    setSelectedRun(run)
    setDrawerOpen(true)
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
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
    <>
      <div className="p-8 space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold">Test Runs</h1>
                  <p className="text-muted-foreground mt-1">
                    View and analyze your test execution results
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setTestDialogOpen(true)}>
                    <TestTube className="mr-2 h-4 w-4" />
                    Test Run
                  </Button>
                  <Button onClick={loadTestRuns} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                  </Button>
                </div>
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
          <div className="flex gap-2 flex-wrap">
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

        {/* Test Runs List - Simplified */}
        {filteredRuns.length > 0 ? (
          <div className="space-y-2">
            {filteredRuns.map((run) => (
              <div
                key={run.id}
                className={cn(
                  "rounded-lg border bg-card p-4 shadow-sm",
                  "hover:shadow-md transition-all cursor-pointer",
                  "hover:border-primary/50 flex items-center justify-between gap-4"
                )}
                onClick={() => handleRunClick(run)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="flex-shrink-0">
                    {getStatusIcon(run.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base truncate">
                      {run.prompt.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {formatTime(run.createdAt)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "flex items-center gap-1 flex-shrink-0",
                    getStatusColor(run.status)
                  )}
                >
                  {getStatusIcon(run.status)}
                  {run.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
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

            {/* Side Drawer for Details */}
            {selectedRun && (
              <SideDrawer open={drawerOpen} onOpenChange={setDrawerOpen}>
                <SideDrawerContent>
                  <SideDrawerHeader>
                    <SideDrawerTitle>{selectedRun.prompt.title}</SideDrawerTitle>
                    <SideDrawerDescription>
                      {formatTime(selectedRun.createdAt)}
                    </SideDrawerDescription>
                  </SideDrawerHeader>

                  <SideDrawerBody>
                    <TestRunDetails testRun={selectedRun} />
                  </SideDrawerBody>
                </SideDrawerContent>
              </SideDrawer>
            )}

            {/* Test Run Dialog */}
            <TestRunDialog
              open={testDialogOpen}
              onOpenChange={setTestDialogOpen}
              onTestRunCreated={loadTestRuns}
            />
          </>
        )
      }
