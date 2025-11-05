/**
 * Shared types between frontend and backend
 */

export interface Prompt {
  id: string
  title: string
  description?: string
  content: PromptContent
  version: number
  userId: string
  createdAt: string
  updatedAt: string
}

export interface PromptContent {
  template: string
  variables?: Record<string, any>
  metadata?: {
    model?: string
    temperature?: number
    maxTokens?: number
    provider?: string
  }
}

export interface PromptVersion {
  id: string
  promptId: string
  version: number
  content: PromptContent
  metadata?: Record<string, any>
  createdAt: string
  createdBy: string
}

export interface TestRun {
  id: string
  promptId: string
  userId: string
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED"
  input: Record<string, any>
  output?: Record<string, any>
  metrics?: {
    latency?: number
    cost?: number
    similarity?: number
    quality?: number
    coherence?: number
    completeness?: number
  }
  error?: string
  createdAt: string
  completedAt?: string
}

export interface LLMProvider {
  name: string
  models: string[]
  defaultModel: string
}

export interface TestSuite {
  id: string
  name: string
  description?: string
  promptId: string
  testCases: TestCase[]
  createdAt: string
  updatedAt: string
}

export interface TestCase {
  id: string
  input: Record<string, any>
  expectedOutput?: string
  metadata?: Record<string, any>
}

