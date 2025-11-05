"use client";

import { useState, useEffect } from "react";
import { promptsApi, testRunsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface Prompt {
  id: string;
  title: string;
  description?: string;
  content: any;
}

interface TestRunDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTestRunCreated?: () => void;
}

export default function TestRunDialog({
  open,
  onOpenChange,
  onTestRunCreated,
}: TestRunDialogProps) {
  const router = useRouter();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<string>("");
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [testInput, setTestInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPrompts, setLoadingPrompts] = useState(true);

  useEffect(() => {
    if (open) {
      loadPrompts();
    }
  }, [open]);

  useEffect(() => {
    if (selectedPromptId) {
      const prompt = prompts.find((p) => p.id === selectedPromptId);
      setSelectedPrompt(prompt || null);
      setTestInput("");
    } else {
      setSelectedPrompt(null);
    }
  }, [selectedPromptId, prompts]);

  const loadPrompts = async () => {
    try {
      setLoadingPrompts(true);
      const response = await promptsApi.getAll();
      setPrompts(response.data);
    } catch (error) {
      console.error("Error loading prompts:", error);
      alert("Failed to load prompts");
    } finally {
      setLoadingPrompts(false);
    }
  };

  const handleTestRun = async () => {
    if (!selectedPromptId || !testInput.trim()) {
      alert("Please select a prompt and enter test input");
      return;
    }

    setLoading(true);
    try {
      const response = await testRunsApi.create({
        promptId: selectedPromptId,
        input: { text: testInput },
      });

      // Close dialog and refresh test runs
      onOpenChange(false);
      setSelectedPromptId("");
      setSelectedPrompt(null);
      setTestInput("");

      // Navigate to test runs page or refresh
      if (onTestRunCreated) {
        onTestRunCreated();
      } else {
        router.refresh();
      }
    } catch (error) {
      console.error("Error creating test run:", error);
      alert("Failed to create test run");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Run Test</DialogTitle>
          <DialogDescription>
            Select a prompt and provide test input to run a test.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Prompt Selection and Test Input Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Prompt Selection with Preview */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prompt-select">Select Prompt *</Label>
                <Select
                  value={selectedPromptId}
                  onValueChange={setSelectedPromptId}
                  disabled={loadingPrompts}
                >
                  <SelectTrigger id="prompt-select">
                    <SelectValue placeholder="Choose a prompt..." />
                  </SelectTrigger>
                  <SelectContent>
                    {prompts.map((prompt) => (
                      <SelectItem key={prompt.id} value={prompt.id}>
                        {prompt.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Selected Prompt Details (Read-only) - Right below Select */}
              {selectedPrompt && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Title
                    </Label>
                    <p className="text-base font-semibold mt-1">
                      {selectedPrompt.title}
                    </p>
                  </div>
                  {selectedPrompt.description && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Description
                      </Label>
                      <p className="text-sm mt-1">
                        {selectedPrompt.description}
                      </p>
                    </div>
                  )}
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      Prompt Template
                    </Label>
                    <pre className="mt-2 p-3 bg-background border rounded-md text-sm font-mono whitespace-pre-wrap overflow-auto max-h-48">
                      {selectedPrompt.content?.template || "No template"}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Test Input */}
            <div className="space-y-2">
              <Label htmlFor="test-input">Test Input (JSON) *</Label>
              <Textarea
                id="test-input"
                placeholder='Enter JSON input, e.g., {"productName": "Smart Watch", "features": ["Heart rate", "GPS"]}'
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                rows={20}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Enter the input data as JSON that will be used to replace
                variables in the prompt template.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleTestRun}
            disabled={loading || !selectedPromptId || !testInput.trim()}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Run Test
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
