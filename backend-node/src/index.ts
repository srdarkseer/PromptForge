import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { PrismaClient } from "@prisma/client"
import { queueTestExecution } from "./services/queueService.js"

dotenv.config()

const app = express()
const prisma = new PrismaClient()

// CORS configuration
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://frontend:3000",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}))
app.use(express.json())

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// Prompts routes
app.get("/api/prompts", async (req, res) => {
  try {
    const prompts = await prisma.prompt.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    })
    res.json(prompts)
  } catch (error) {
    console.error("Error fetching prompts:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.get("/api/prompts/:id", async (req, res) => {
  try {
    const prompt = await prisma.prompt.findUnique({
      where: { id: req.params.id },
      include: {
        versions: {
          orderBy: { version: "desc" },
        },
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    })

    if (!prompt) {
      return res.status(404).json({ error: "Prompt not found" })
    }

    res.json(prompt)
  } catch (error) {
    console.error("Error fetching prompt:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/prompts", async (req, res) => {
  try {
    const { title, description, content, userId } = req.body

    if (!title || !content) {
      return res.status(400).json({ error: "Missing required fields: title and content" })
    }

    // Get or create default user if userId not provided
    let finalUserId = userId
    if (!finalUserId) {
      let defaultUser = await prisma.user.findFirst({
        where: { email: "default@promptforge.local" },
      })
      
      if (!defaultUser) {
        defaultUser = await prisma.user.create({
          data: {
            email: "default@promptforge.local",
            name: "Default User",
          },
        })
      }
      finalUserId = defaultUser.id
    }

    const prompt = await prisma.prompt.create({
      data: {
        title,
        description,
        content,
        userId: finalUserId,
        versions: {
          create: {
            version: 1,
            content,
            createdBy: finalUserId,
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    })

    res.status(201).json(prompt)
  } catch (error) {
    console.error("Error creating prompt:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.put("/api/prompts/:id", async (req, res) => {
  try {
    const { title, description, content, userId } = req.body
    const promptId = req.params.id

    const existingPrompt = await prisma.prompt.findUnique({
      where: { id: promptId },
    })

    if (!existingPrompt) {
      return res.status(404).json({ error: "Prompt not found" })
    }

    // Create new version
    const newVersion = existingPrompt.version + 1

    const prompt = await prisma.prompt.update({
      where: { id: promptId },
      data: {
        title: title || existingPrompt.title,
        description: description !== undefined ? description : existingPrompt.description,
        content,
        version: newVersion,
        versions: {
          create: {
            version: newVersion,
            content,
            createdBy: userId,
          },
        },
      },
      include: {
        versions: {
          orderBy: { version: "desc" },
        },
      },
    })

    res.json(prompt)
  } catch (error) {
    console.error("Error updating prompt:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.delete("/api/prompts/:id", async (req, res) => {
  try {
    await prisma.prompt.delete({
      where: { id: req.params.id },
    })

    res.status(204).send()
  } catch (error) {
    console.error("Error deleting prompt:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Test runs routes
app.get("/api/test-runs", async (req, res) => {
  try {
    const testRuns = await prisma.testRun.findMany({
      include: {
        prompt: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })
    res.json(testRuns)
  } catch (error) {
    console.error("Error fetching test runs:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/test-runs", async (req, res) => {
  try {
    const { promptId, userId, input } = req.body

    if (!promptId || !input) {
      return res.status(400).json({ error: "Missing required fields: promptId and input" })
    }

    // Get or create default user if userId not provided
    let finalUserId = userId
    if (!finalUserId) {
      let defaultUser = await prisma.user.findFirst({
        where: { email: "default@promptforge.local" },
      })
      
      if (!defaultUser) {
        defaultUser = await prisma.user.create({
          data: {
            email: "default@promptforge.local",
            name: "Default User",
          },
        })
      }
      finalUserId = defaultUser.id
    }

    const testRun = await prisma.testRun.create({
      data: {
        promptId,
        userId: finalUserId,
        input,
        status: "PENDING",
      },
      include: {
        prompt: true,
      },
    })

    // Queue job to Python backend for execution
    try {
      const prompt = await prisma.prompt.findUnique({
        where: { id: promptId },
      })

      if (prompt) {
        await queueTestExecution(
          promptId,
          testRun.id,
          prompt.content as any,
          input,
          "openai", // Default provider, can be made configurable
          undefined, // Default model
          0.7, // Default temperature
          undefined // Default max tokens
        )
      }
    } catch (error) {
      console.error("Error queueing test execution:", error)
      // Don't fail the request, just log the error
      // The test run is still created and can be manually triggered
    }

    res.status(201).json(testRun)
  } catch (error) {
    console.error("Error creating test run:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.get("/api/test-runs/:id", async (req, res) => {
  try {
    const testRun = await prisma.testRun.findUnique({
      where: { id: req.params.id },
      include: {
        prompt: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    })

    if (!testRun) {
      return res.status(404).json({ error: "Test run not found" })
    }

    res.json(testRun)
  } catch (error) {
    console.error("Error fetching test run:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.patch("/api/test-runs/:id", async (req, res) => {
  try {
    const { status, output, metrics, error, completedAt } = req.body

    const updateData: any = {}
    if (status) updateData.status = status
    if (output !== undefined) updateData.output = output
    if (metrics !== undefined) updateData.metrics = metrics
    if (error !== undefined) updateData.error = error
    if (completedAt) updateData.completedAt = new Date(completedAt * 1000)

    const testRun = await prisma.testRun.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        prompt: true,
      },
    })

    res.json(testRun)
  } catch (error) {
    console.error("Error updating test run:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.patch("/api/test-runs/:id", async (req, res) => {
  try {
    const { status, output, metrics, error, completedAt } = req.body
    const testRunId = req.params.id

    const updateData: any = {}
    if (status) updateData.status = status
    if (output) updateData.output = output
    if (metrics) updateData.metrics = metrics
    if (error) updateData.error = error
    if (completedAt) updateData.completedAt = new Date(completedAt * 1000)

    const testRun = await prisma.testRun.update({
      where: { id: testRunId },
      data: updateData,
      include: {
        prompt: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    })

    res.json(testRun)
  } catch (error) {
    console.error("Error updating test run:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})

// Graceful shutdown
process.on("SIGTERM", async () => {
  await prisma.$disconnect()
  process.exit(0)
})

