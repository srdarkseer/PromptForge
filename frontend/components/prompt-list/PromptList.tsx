"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { promptsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2 } from "lucide-react"
import CreatePromptDialog from "@/components/prompt-create/CreatePromptDialog"

interface Prompt {
  id: string
  title: string
  description?: string
  version: number
  createdAt: string
  updatedAt: string
}

export default function PromptList() {
  const router = useRouter()
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)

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

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm("Are you sure you want to delete this prompt?")) return

    try {
      await promptsApi.delete(id)
      loadPrompts()
    } catch (error) {
      console.error("Error deleting prompt:", error)
      alert("Failed to delete prompt")
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading prompts...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Prompts</h1>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Prompt
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {prompts.map((prompt) => (
            <div
              key={prompt.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => router.push(`/prompts/${prompt.id}`)}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-lg">{prompt.title}</h3>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/prompts/${prompt.id}`)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={(e) => handleDelete(prompt.id, e)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {prompt.description && (
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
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
            <p className="mb-4">No prompts yet. Create your first prompt to get started.</p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Prompt
            </Button>
          </div>
        )}
      </div>

      <CreatePromptDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </>
  )
}

