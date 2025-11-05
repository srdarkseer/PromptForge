"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { promptsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, Loader2 } from "lucide-react"

interface Prompt {
  id: string
  title: string
  description?: string
  content: any
  version: number
  createdAt: string
  updatedAt: string
}

export default function PromptDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadPrompt()
  }, [params.id])

  const loadPrompt = async () => {
    try {
      setLoading(true)
      const response = await promptsApi.getById(params.id as string)
      setPrompt(response.data)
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
    <div className="p-8 max-w-4xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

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
    </div>
  )
}

