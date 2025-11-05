import axios from "axios"

// Use Docker service name if in Docker, otherwise localhost
const PYTHON_API_URL = process.env.PYTHON_API_URL || 
  (process.env.NODE_ENV === "production" ? "http://backend-python:8000" : "http://localhost:8000")

export async function queueTestExecution(
  promptId: string,
  testRunId: string,
  promptContent: any,
  inputData: any,
  provider: string = "openai",
  model?: string,
  temperature: number = 0.7,
  maxTokens?: number
) {
  try {
    const response = await axios.post(
      `${PYTHON_API_URL}/api/execute`,
      {
        prompt_id: promptId,
        test_run_id: testRunId,
        prompt_content: promptContent,
        input_data: inputData,
        provider,
        model,
        temperature,
        max_tokens: maxTokens,
      },
      {
        timeout: 10000,
      }
    )

    return response.data
  } catch (error: any) {
    console.error("Error queueing test execution:", error.message)
    throw new Error(`Failed to queue test execution: ${error.message}`)
  }
}

export async function getTaskStatus(taskId: string) {
  try {
    const response = await axios.get(`${PYTHON_API_URL}/api/task/${taskId}`, {
      timeout: 5000,
    })
    return response.data
  } catch (error: any) {
    console.error("Error getting task status:", error.message)
    throw new Error(`Failed to get task status: ${error.message}`)
  }
}

