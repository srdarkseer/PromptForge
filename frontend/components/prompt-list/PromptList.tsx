"use client"

import { useEffect, useState } from "react"
import { promptsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

interface Prompt {
  id: string
  title: string
  description?: string
  version: number
  createdAt: string
  updatedAt: string
}

export default function PromptList() {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPrompts()
  }, [])

  const loadPrompts = async () => {
    try {
      setLoading(true)
      const response = await promptsApi.getAll()
      setPrompts(response.data)
    } catch (error) {
      console.error("Error loading prompts:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="p-8">Loading prompts...</div>
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Prompts</h1>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Prompt
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {prompts.map((prompt) => (
          <div
            key={prompt.id}
            className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
          >
            <h3 className="font-semibold text-lg mb-2">{prompt.title}</h3>
            {prompt.description && (
              <p className="text-sm text-muted-foreground mb-4">
                {prompt.description}
              </p>
            )}
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>v{prompt.version}</span>
              <span>
                {new Date(prompt.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {prompts.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No prompts yet. Create your first prompt to get started.</p>
        </div>
      )}
    </div>
  )
}

