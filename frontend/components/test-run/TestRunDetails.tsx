"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Clock, Loader2, Play, Copy, Check, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useState } from "react"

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

interface TestRunDetailsProps {
  testRun: TestRun
}

function formatJson(value: any): string {
  if (typeof value === "string") {
    try {
      // Try to parse as JSON and format it
      const parsed = JSON.parse(value)
      return JSON.stringify(parsed, null, 2)
    } catch {
      // If not valid JSON, return as is
      return value
    }
  }
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value, null, 2)
  }
  return String(value)
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 w-8 p-0"
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="h-4 w-4 text-green-600" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  )
}

function JsonDisplay({ value, title }: { value: any; title: string }) {
  const formatted = formatJson(value)
  const isJson = typeof value === "object" || (typeof value === "string" && value.trim().startsWith("{"))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">{title}</h3>
        <CopyButton text={formatted} />
      </div>
      <div className="relative">
        <pre className="p-5 bg-slate-950 text-slate-50 rounded-lg border border-slate-800 overflow-auto max-h-[500px] text-sm font-mono leading-relaxed">
          <code className="text-slate-50">{formatted}</code>
        </pre>
      </div>
    </div>
  )
}

function OutputDisplay({ output }: { output: any }) {
  const [copied, setCopied] = useState(false)

  // If output has content property (like from LLM providers)
  if (output && typeof output === "object" && output.content) {
    const content = typeof output.content === "string" 
      ? output.content 
      : JSON.stringify(output.content, null, 2)
    
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Output</h3>
          <CopyButton text={content} />
        </div>
        <div className="p-5 bg-slate-950 text-slate-50 rounded-lg border border-slate-800">
          <p className="text-sm whitespace-pre-wrap font-mono leading-relaxed text-slate-50 max-h-[500px] overflow-auto">
            {content}
          </p>
        </div>
      </div>
    )
  }
  
  // If output is a string
  if (typeof output === "string") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Output</h3>
          <CopyButton text={output} />
        </div>
        <div className="p-5 bg-slate-950 text-slate-50 rounded-lg border border-slate-800">
          <p className="text-sm whitespace-pre-wrap font-mono leading-relaxed text-slate-50 max-h-[500px] overflow-auto">
            {output}
          </p>
        </div>
      </div>
    )
  }
  
  // Otherwise format as JSON
  return <JsonDisplay value={output} title="Output" />
}

export default function TestRunDetails({ testRun }: TestRunDetailsProps) {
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

  return (
    <div className="space-y-6">
      {/* Timestamps and Status - At Top */}
      <div className="flex items-center justify-between text-sm text-muted-foreground pb-4 border-b">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span className="font-medium text-foreground">Created:</span>
            <span>{new Date(testRun.createdAt).toLocaleString()}</span>
          </div>
          {testRun.completedAt && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="font-medium text-foreground">Completed:</span>
              <span>{new Date(testRun.completedAt).toLocaleString()}</span>
            </div>
          )}
        </div>
        <Badge
          variant="outline"
          className={cn(
            "flex items-center gap-1 w-fit",
            getStatusColor(testRun.status)
          )}
        >
          {getStatusIcon(testRun.status)}
          {testRun.status}
        </Badge>
      </div>

      {/* Metrics - Single Line */}
      {testRun.metrics && (
        <div>
          <h3 className="text-sm font-medium mb-3">Metrics</h3>
          <div className="grid grid-cols-4 gap-4">
            {testRun.metrics.latency !== undefined && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <p className="text-xs text-muted-foreground mb-1">Latency</p>
                <p className="text-lg font-semibold">{testRun.metrics.latency}ms</p>
              </div>
            )}
            {testRun.metrics.cost !== undefined && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <p className="text-xs text-muted-foreground mb-1">Cost</p>
                <p className="text-lg font-semibold">
                  ${testRun.metrics.cost.toFixed(6)}
                </p>
              </div>
            )}
            {testRun.metrics.quality !== undefined && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <p className="text-xs text-muted-foreground mb-1">Quality</p>
                <p className="text-lg font-semibold">
                  {(testRun.metrics.quality * 100).toFixed(1)}%
                </p>
              </div>
            )}
            {testRun.metrics.similarity !== undefined && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <p className="text-xs text-muted-foreground mb-1">Similarity</p>
                <p className="text-lg font-semibold">
                  {(testRun.metrics.similarity * 100).toFixed(1)}%
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Input */}
      <JsonDisplay value={testRun.input} title="Input" />

      {/* Output */}
      {testRun.output && (
        <OutputDisplay output={testRun.output} />
      )}

      {/* Error */}
      {testRun.error && (
        <div>
          <h3 className="text-sm font-medium mb-2 text-destructive">Error</h3>
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive font-mono whitespace-pre-wrap">
              {testRun.error}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
