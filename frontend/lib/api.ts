import axios from "axios"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Prompts API
export const promptsApi = {
  getAll: () => api.get("/api/prompts"),
  getById: (id: string) => api.get(`/api/prompts/${id}`),
  create: (data: {
    title: string
    description?: string
    content: any
    userId?: string
  }) => api.post("/api/prompts", data),
  update: (id: string, data: {
    title?: string
    description?: string
    content?: any
    userId?: string
  }) => api.put(`/api/prompts/${id}`, data),
  delete: (id: string) => api.delete(`/api/prompts/${id}`),
}

// Test Runs API
export const testRunsApi = {
  getAll: () => api.get("/api/test-runs"),
  getById: (id: string) => api.get(`/api/test-runs/${id}`),
  create: (data: {
    promptId: string
    userId?: string
    input: any
  }) => api.post("/api/test-runs", data),
}

