"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { promptsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Search, FileText } from "lucide-react"
import CreatePromptDialog from "@/components/prompt-create/CreatePromptDialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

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
  const [filteredPrompts, setFilteredPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    loadPrompts()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredPrompts(prompts)
    } else {
      const filtered = prompts.filter(
        (prompt) =>
          prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prompt.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredPrompts(filtered)
    }
  }, [searchQuery, prompts])

  const loadPrompts = async () => {
    try {
      setLoading(true)
      const response = await promptsApi.getAll()
      setPrompts(response.data)
      setFilteredPrompts(response.data)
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
      <div className="p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Prompts</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your prompt templates
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            New Prompt
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search prompts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Prompts Grid */}
        {filteredPrompts.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPrompts.map((prompt) => (
              <div
                key={prompt.id}
                className={cn(
                  "group relative rounded-lg border bg-card p-6",
                  "hover:shadow-lg transition-all duration-200 cursor-pointer",
                  "hover:border-primary/50"
                )}
                onClick={() => router.push(`/prompts/${prompt.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full bg-primary/10 p-2">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg leading-tight">
                        {prompt.title}
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        v{prompt.version}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
                      className="h-8 w-8 text-destructive hover:text-destructive"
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

                <div className="flex justify-between items-center text-xs text-muted-foreground pt-4 border-t">
                  <span>
                    {new Date(prompt.updatedAt).toLocaleDateString()}
                  </span>
                  <span className="px-2 py-1 rounded-full bg-muted">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">
              {searchQuery ? "No prompts found" : "No prompts yet"}
            </p>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? "Try adjusting your search query"
                : "Create your first prompt to get started"}
            </p>
            {!searchQuery && (
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Prompt
              </Button>
            )}
          </div>
        )}
      </div>

      <CreatePromptDialog
        open={createDialogOpen}
        onOpenChange={(open) => {
          setCreateDialogOpen(open)
          if (!open) {
            // Refresh prompts when dialog closes (prompt was created)
            loadPrompts()
          }
        }}
      />
    </>
  )
}
