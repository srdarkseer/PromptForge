from celery import Celery
import os
from dotenv import load_dotenv

load_dotenv()

celery_app = Celery(
    "promptforge",
    broker=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
    backend=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes
    task_soft_time_limit=240,  # 4 minutes
)

@celery_app.task(bind=True, name="app.execute_prompt_task")
def execute_prompt_task(
    self,
    prompt_id: str,
    test_run_id: str,
    prompt_content: dict,
    input_data: dict,
    provider: str = "openai",
    model: str = None,
    temperature: float = 0.7,
    max_tokens: int = None,
):
    """
    Execute a prompt with the specified LLM provider.
    This is a Celery task that runs asynchronously.
    """
    from app.llm_providers import LLMProvider
    from app.scoring_engine import ScoringEngine
    import httpx
    import time

    start_time = time.time()

    try:
        # Update task state
        self.update_state(state="PROGRESS", meta={"current": 10, "total": 100})

        # Initialize LLM provider
        from app.llm_providers import get_provider
        llm_provider = get_provider(provider)

        # Execute prompt
        self.update_state(state="PROGRESS", meta={"current": 30, "total": 100})
        
        # Parse input_data - handle both JSON string and object formats
        processed_input = input_data
        if isinstance(input_data, dict) and "text" in input_data:
            # If input is {"text": "..."}, try to parse the text as JSON
            import json
            try:
                text_content = input_data.get("text", "")
                if isinstance(text_content, str):
                    # Try to parse as JSON
                    parsed = json.loads(text_content)
                    if isinstance(parsed, dict):
                        processed_input = parsed
                    else:
                        # If not a dict, use as is
                        processed_input = {"text": text_content}
                else:
                    processed_input = input_data
            except (json.JSONDecodeError, ValueError):
                # If parsing fails, use the text as is
                processed_input = input_data
        
        result = llm_provider.execute(
            prompt_content=prompt_content,
            input_data=processed_input,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
        )

        self.update_state(state="PROGRESS", meta={"current": 70, "total": 100})

        # Calculate metrics
        latency = int((time.time() - start_time) * 1000)  # milliseconds
        cost = llm_provider.calculate_cost(result, model or llm_provider.default_model)

        # Initialize scoring engine
        scoring_engine = ScoringEngine()

        # Evaluate output
        scores = scoring_engine.evaluate(
            actual_output=result.get("content", ""),
            expected_output=None,  # Can be provided from test suite
            metadata={"latency": latency, "cost": cost},
        )

        self.update_state(state="PROGRESS", meta={"current": 90, "total": 100})

        # Update test run in Node.js backend
        node_backend_url = os.getenv("NODE_BACKEND_URL", "http://localhost:4000")
        update_data = {
            "status": "COMPLETED",
            "output": result,
            "metrics": {
                "latency": latency,
                "cost": cost,
                "similarity": scores.get("similarity"),
                "quality": scores.get("quality"),
            },
            "completedAt": time.time(),
        }

        httpx.patch(
            f"{node_backend_url}/api/test-runs/{test_run_id}",
            json=update_data,
            timeout=10.0,
        )

        self.update_state(state="PROGRESS", meta={"current": 100, "total": 100})

        return {
            "test_run_id": test_run_id,
            "status": "completed",
            "output": result,
            "metrics": {
                "latency": latency,
                "cost": cost,
                "similarity": scores.get("similarity"),
                "quality": scores.get("quality"),
            },
        }

    except Exception as e:
        # Update test run with error
        node_backend_url = os.getenv("NODE_BACKEND_URL", "http://localhost:4000")
        error_message = str(e)
        error_data = {
            "status": "FAILED",
            "error": error_message,
        }

        try:
            httpx.patch(
                f"{node_backend_url}/api/test-runs/{test_run_id}",
                json=error_data,
                timeout=10.0,
            )
        except Exception as patch_error:
            print(f"Failed to update test run status: {patch_error}")

        # Don't retry on import errors - they won't fix themselves
        if "ImportError" in error_message or "cannot import" in error_message:
            return {
                "test_run_id": test_run_id,
                "status": "failed",
                "error": error_message,
            }
        
        # Retry for other errors
        raise self.retry(exc=e, countdown=60, max_retries=3)

