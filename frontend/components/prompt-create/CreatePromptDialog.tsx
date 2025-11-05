"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { promptsApi } from "@/lib/api"
import { useRouter } from "next/navigation"

interface CreatePromptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreatePromptDialog({
  open,
  onOpenChange,
}: CreatePromptDialogProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    template: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // For now, use a mock userId - in production, get from session
      const userId = "user-1" // TODO: Get from auth session

      const response = await promptsApi.create({
        title: formData.title,
        description: formData.description || undefined,
        content: {
          template: formData.template,
          variables: {},
        },
        userId,
      })

      // Reset form
      setFormData({ title: "", description: "", template: "" })
      onOpenChange(false)
      router.refresh() // Refresh to show new prompt
    } catch (error) {
      console.error("Error creating prompt:", error)
      alert("Failed to create prompt. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Prompt</DialogTitle>
          <DialogDescription>
            Create a new prompt template. You can add variables and test it later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Email Summarizer"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Brief description of the prompt"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="template">Prompt Template *</Label>
              <Textarea
                id="template"
                placeholder="Enter your prompt template. Use {{variable}} for variables."
                value={formData.template}
                onChange={(e) =>
                  setFormData({ ...formData, template: e.target.value })
                }
                rows={8}
                required
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Use {"{{variableName}}"} for variables that will be replaced during execution.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Prompt"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

