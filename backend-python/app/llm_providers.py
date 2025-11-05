from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import openai
import anthropic
import google.generativeai as genai
try:
    from mistralai import Mistral
except ImportError:
    try:
        from mistralai.client import Mistral
    except ImportError:
        Mistral = None  # Mistral not available
import os
from dotenv import load_dotenv

load_dotenv()


class LLMProvider(ABC):
    """Abstract base class for LLM providers."""

    @abstractmethod
    def execute(
        self,
        prompt_content: Dict[str, Any],
        input_data: Dict[str, Any],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> Dict[str, Any]:
        pass

    @abstractmethod
    def calculate_cost(self, result: Dict[str, Any], model: str) -> float:
        pass


class OpenAIProvider(LLMProvider):
    def __init__(self):
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.default_model = "gpt-4-turbo-preview"

    def execute(
        self,
        prompt_content: Dict[str, Any],
        input_data: Dict[str, Any],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> Dict[str, Any]:
        # Build prompt from content and input
        prompt_text = self._build_prompt(prompt_content, input_data)

        response = self.client.chat.completions.create(
            model=model or self.default_model,
            messages=[{"role": "user", "content": prompt_text}],
            temperature=temperature,
            max_tokens=max_tokens,
        )

        return {
            "content": response.choices[0].message.content,
            "model": response.model,
            "usage": {
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens,
            },
        }

    def calculate_cost(self, result: Dict[str, Any], model: str) -> float:
        # Pricing per 1M tokens (as of 2024)
        pricing = {
            "gpt-4-turbo-preview": {"input": 10.0, "output": 30.0},
            "gpt-4": {"input": 30.0, "output": 60.0},
            "gpt-3.5-turbo": {"input": 0.5, "output": 1.5},
        }

        usage = result.get("usage", {})
        model_pricing = pricing.get(model, pricing["gpt-3.5-turbo"])

        input_cost = (usage.get("prompt_tokens", 0) / 1_000_000) * model_pricing["input"]
        output_cost = (usage.get("completion_tokens", 0) / 1_000_000) * model_pricing["output"]

        return input_cost + output_cost

    def _build_prompt(self, prompt_content: Dict[str, Any], input_data: Dict[str, Any]) -> str:
        # Simple prompt building - can be enhanced based on prompt structure
        template = prompt_content.get("template", "")
        variables = prompt_content.get("variables", {})

        # Replace variables with input data
        prompt = template
        for key, value in {**variables, **input_data}.items():
            prompt = prompt.replace(f"{{{{{key}}}}}", str(value))

        return prompt


class AnthropicProvider(LLMProvider):
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.default_model = "claude-3-opus-20240229"

    def execute(
        self,
        prompt_content: Dict[str, Any],
        input_data: Dict[str, Any],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> Dict[str, Any]:
        prompt_text = self._build_prompt(prompt_content, input_data)

        response = self.client.messages.create(
            model=model or self.default_model,
            max_tokens=max_tokens or 4096,
            temperature=temperature,
            messages=[{"role": "user", "content": prompt_text}],
        )

        return {
            "content": response.content[0].text,
            "model": response.model,
            "usage": {
                "input_tokens": response.usage.input_tokens,
                "output_tokens": response.usage.output_tokens,
            },
        }

    def calculate_cost(self, result: Dict[str, Any], model: str) -> float:
        pricing = {
            "claude-3-opus-20240229": {"input": 15.0, "output": 75.0},
            "claude-3-sonnet-20240229": {"input": 3.0, "output": 15.0},
            "claude-3-haiku-20240307": {"input": 0.25, "output": 1.25},
        }

        usage = result.get("usage", {})
        model_pricing = pricing.get(model, pricing["claude-3-sonnet-20240229"])

        input_cost = (usage.get("input_tokens", 0) / 1_000_000) * model_pricing["input"]
        output_cost = (usage.get("output_tokens", 0) / 1_000_000) * model_pricing["output"]

        return input_cost + output_cost

    def _build_prompt(self, prompt_content: Dict[str, Any], input_data: Dict[str, Any]) -> str:
        template = prompt_content.get("template", "")
        variables = prompt_content.get("variables", [])
        
        # Variables can be a list of names or a dict - handle both
        if isinstance(variables, list):
            # Variables is a list of variable names, use input_data for values
            var_dict = {}
            for var_name in variables:
                if var_name in input_data:
                    var_dict[var_name] = input_data[var_name]
            # Merge with any other input_data keys
            all_data = {**var_dict, **input_data}
        elif isinstance(variables, dict):
            # Variables is a dict, merge with input_data
            all_data = {**variables, **input_data}
        else:
            # Just use input_data
            all_data = input_data

        def format_value(value: Any) -> str:
            """Format a value for template replacement."""
            if isinstance(value, list):
                # Format list as bullet points or comma-separated
                if all(isinstance(item, str) for item in value):
                    return "\n".join(f"- {item}" for item in value)
                return ", ".join(str(item) for item in value)
            elif isinstance(value, dict):
                # Format dict as key-value pairs
                return "\n".join(f"{k}: {v}" for k, v in value.items())
            else:
                return str(value)

        prompt = template
        for key, value in all_data.items():
            formatted_value = format_value(value)
            prompt = prompt.replace(f"{{{{{key}}}}}", formatted_value)

        return prompt


class MistralProvider(LLMProvider):
    def __init__(self):
        if Mistral is None:
            raise ImportError("Mistral client not available. Install mistralai package.")
        self.client = Mistral(api_key=os.getenv("MISTRAL_API_KEY"))
        self.default_model = "mistral-large-latest"

    def execute(
        self,
        prompt_content: Dict[str, Any],
        input_data: Dict[str, Any],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> Dict[str, Any]:
        prompt_text = self._build_prompt(prompt_content, input_data)

        response = self.client.chat.completions.create(
            model=model or self.default_model,
            messages=[{"role": "user", "content": prompt_text}],
            temperature=temperature,
            max_tokens=max_tokens,
        )

        return {
            "content": response.choices[0].message.content,
            "model": response.model,
            "usage": {
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens,
            },
        }

    def calculate_cost(self, result: Dict[str, Any], model: str) -> float:
        pricing = {
            "mistral-large-latest": {"input": 8.0, "output": 24.0},
            "mistral-medium-latest": {"input": 2.7, "output": 8.1},
            "mistral-small-latest": {"input": 1.0, "output": 3.0},
        }

        usage = result.get("usage", {})
        model_pricing = pricing.get(model, pricing["mistral-small-latest"])

        input_cost = (usage.get("prompt_tokens", 0) / 1_000_000) * model_pricing["input"]
        output_cost = (usage.get("completion_tokens", 0) / 1_000_000) * model_pricing["output"]

        return input_cost + output_cost

    def _build_prompt(self, prompt_content: Dict[str, Any], input_data: Dict[str, Any]) -> str:
        template = prompt_content.get("template", "")
        variables = prompt_content.get("variables", [])
        
        # Variables can be a list of names or a dict - handle both
        if isinstance(variables, list):
            # Variables is a list of variable names, use input_data for values
            var_dict = {}
            for var_name in variables:
                if var_name in input_data:
                    var_dict[var_name] = input_data[var_name]
            # Merge with any other input_data keys
            all_data = {**var_dict, **input_data}
        elif isinstance(variables, dict):
            # Variables is a dict, merge with input_data
            all_data = {**variables, **input_data}
        else:
            # Just use input_data
            all_data = input_data

        def format_value(value: Any) -> str:
            """Format a value for template replacement."""
            if isinstance(value, list):
                # Format list as bullet points or comma-separated
                if all(isinstance(item, str) for item in value):
                    return "\n".join(f"- {item}" for item in value)
                return ", ".join(str(item) for item in value)
            elif isinstance(value, dict):
                # Format dict as key-value pairs
                return "\n".join(f"{k}: {v}" for k, v in value.items())
            else:
                return str(value)

        prompt = template
        for key, value in all_data.items():
            formatted_value = format_value(value)
            prompt = prompt.replace(f"{{{{{key}}}}}", formatted_value)

        return prompt


class GeminiProvider(LLMProvider):
    def __init__(self):
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY environment variable is not set")
        genai.configure(api_key=api_key)
        # Use a model that's available - check for Gemini 2.0/2.5 models
        # User's API key has access to newer models
        self.default_model = "models/gemini-2.0-flash"  # Fast and available model

    def execute(
        self,
        prompt_content: Dict[str, Any],
        input_data: Dict[str, Any],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
    ) -> Dict[str, Any]:
        prompt_text = self._build_prompt(prompt_content, input_data)
        model_name = model or self.default_model

        # Use the new GenerativeModel API (v0.3.0+)
        # Ensure model name has models/ prefix
        if not model_name.startswith("models/"):
            model_name = f"models/{model_name}"
        
        try:
            # Try GenerativeModel first (new API - should be available in v0.8.5)
            if hasattr(genai, 'GenerativeModel'):
                model_instance = genai.GenerativeModel(model_name)
                generation_config = {}
                if temperature is not None:
                    generation_config["temperature"] = temperature
                if max_tokens is not None:
                    generation_config["max_output_tokens"] = max_tokens
                
                response = model_instance.generate_content(
                    prompt_text,
                    generation_config=generation_config if generation_config else None,
                )
                
                # Extract text from response
                if hasattr(response, 'text'):
                    content = response.text
                elif hasattr(response, 'candidates') and len(response.candidates) > 0:
                    content = response.candidates[0].content.parts[0].text
                else:
                    content = str(response)
            elif hasattr(genai, 'generate_text'):
                # Old API (v0.2.x) - use generate_text as fallback
                # Ensure model name has models/ prefix
                if not model_name.startswith("models/"):
                    model_name = f"models/{model_name}"
                
                response = genai.generate_text(
                    model=model_name,
                    prompt=prompt_text,
                    temperature=temperature,
                    max_output_tokens=max_tokens,
                )
                
                # Extract text from response
                if hasattr(response, 'result'):
                    content = response.result
                elif hasattr(response, 'output'):
                    content = response.output
                else:
                    content = str(response)
            else:
                raise ValueError("Unsupported google-generativeai version. GenerativeModel not available. Please upgrade to >=0.3.0")
        except Exception as e:
            raise ValueError(f"Failed to generate content with Gemini: {str(e)}")

        return {
            "content": content,
            "model": model_name,
            "usage": {},  # Gemini doesn't provide detailed usage in the same way
        }

    def calculate_cost(self, result: Dict[str, Any], model: str) -> float:
        # Approximate pricing for Gemini
        pricing = {
            "gemini-pro": {"input": 0.5, "output": 1.5},
        }

        # Since we don't have exact token counts, estimate based on content length
        content = result.get("content", "")
        estimated_tokens = len(content.split()) * 1.3  # Rough estimate

        model_pricing = pricing.get(model, pricing["gemini-pro"])
        return (estimated_tokens / 1_000_000) * model_pricing["output"]

    def _build_prompt(self, prompt_content: Dict[str, Any], input_data: Dict[str, Any]) -> str:
        template = prompt_content.get("template", "")
        variables = prompt_content.get("variables", [])
        
        # Variables can be a list of names or a dict - handle both
        if isinstance(variables, list):
            # Variables is a list of variable names, use input_data for values
            var_dict = {}
            for var_name in variables:
                if var_name in input_data:
                    var_dict[var_name] = input_data[var_name]
            # Merge with any other input_data keys
            all_data = {**var_dict, **input_data}
        elif isinstance(variables, dict):
            # Variables is a dict, merge with input_data
            all_data = {**variables, **input_data}
        else:
            # Just use input_data
            all_data = input_data

        def format_value(value: Any) -> str:
            """Format a value for template replacement."""
            if isinstance(value, list):
                # Format list as bullet points or comma-separated
                if all(isinstance(item, str) for item in value):
                    return "\n".join(f"- {item}" for item in value)
                return ", ".join(str(item) for item in value)
            elif isinstance(value, dict):
                # Format dict as key-value pairs
                return "\n".join(f"{k}: {v}" for k, v in value.items())
            else:
                return str(value)

        prompt = template
        for key, value in all_data.items():
            formatted_value = format_value(value)
            prompt = prompt.replace(f"{{{{{key}}}}}", formatted_value)

        return prompt


def get_provider(provider: str) -> LLMProvider:
    """Factory function to get the appropriate LLM provider."""
    providers = {
        "openai": OpenAIProvider,
        "anthropic": AnthropicProvider,
        "mistral": MistralProvider,
        "gemini": GeminiProvider,
    }

    provider_class = providers.get(provider.lower())
    if not provider_class:
        raise ValueError(f"Unsupported provider: {provider}")

    return provider_class()

