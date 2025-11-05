from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
import os
from dotenv import load_dotenv
from app.llm_providers import LLMProvider
from app.scoring_engine import ScoringEngine
from app.celery_app import execute_prompt_task

load_dotenv()

app = FastAPI(title="PromptForge Python API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:4000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ExecutePromptRequest(BaseModel):
    prompt_id: str
    test_run_id: str
    prompt_content: Dict[str, Any]
    input_data: Dict[str, Any]
    provider: str = "openai"
    model: Optional[str] = None
    temperature: float = 0.7
    max_tokens: Optional[int] = None


class ExecutePromptResponse(BaseModel):
    test_run_id: str
    status: str
    message: str


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "promptforge-python-api"}


@app.post("/api/execute", response_model=ExecutePromptResponse)
async def execute_prompt(request: ExecutePromptRequest, background_tasks: BackgroundTasks):
    """
    Execute a prompt with given input and return results.
    This endpoint queues the job to Celery for async processing.
    """
    try:
        # Queue the task to Celery
        task = execute_prompt_task.delay(
            prompt_id=request.prompt_id,
            test_run_id=request.test_run_id,
            prompt_content=request.prompt_content,
            input_data=request.input_data,
            provider=request.provider,
            model=request.model,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
        )

        return ExecutePromptResponse(
            test_run_id=request.test_run_id,
            status="queued",
            message=f"Task queued with ID: {task.id}",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/task/{task_id}")
async def get_task_status(task_id: str):
    """
    Get the status of a Celery task.
    """
    from celery.result import AsyncResult
    from app.celery_app import celery_app

    task_result = AsyncResult(task_id, app=celery_app)

    if task_result.state == "PENDING":
        response = {"status": "pending"}
    elif task_result.state == "PROGRESS":
        response = {
            "status": "running",
            "progress": task_result.info.get("current", 0),
        }
    elif task_result.state == "SUCCESS":
        response = {
            "status": "completed",
            "result": task_result.result,
        }
    else:
        response = {
            "status": "failed",
            "error": str(task_result.info),
        }

    return response


@app.post("/api/evaluate")
async def evaluate_output(
    test_run_id: str,
    expected_output: Optional[str] = None,
    actual_output: str,
    metadata: Optional[Dict[str, Any]] = None,
):
    """
    Evaluate LLM output using the scoring engine.
    """
    try:
        scoring_engine = ScoringEngine()
        scores = scoring_engine.evaluate(
            expected_output=expected_output,
            actual_output=actual_output,
            metadata=metadata or {},
        )

        return {
            "test_run_id": test_run_id,
            "scores": scores,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

