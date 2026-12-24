"""One client per agent, each with its own API key, model and endpoint."""

import logging
from functools import lru_cache
from typing import TypeVar

import openai
from pydantic import BaseModel, ValidationError

from ..config import AgentName, get_settings

log = logging.getLogger(__name__)
T = TypeVar("T", bound=BaseModel)

LABELS = {"cv": "CV Intelligence", "job": "Job Matching", "skill": "Skill Gap"}


class AgentError(Exception):
    """A failure whose message is safe and useful to show to the user."""


@lru_cache
def _client(name: AgentName) -> openai.OpenAI:
    config = get_settings().agent(name)
    if not config.api_key:
        raise AgentError(
            f"The {LABELS[name]} agent has no API key. "
            f"Set {name.upper()}_AGENT_API_KEY in backend/.env and restart the backend."
        )
    # The SDK waits out 429s using the provider's Retry-After header.
    return openai.OpenAI(
        api_key=config.api_key, base_url=config.base_url, timeout=90, max_retries=4
    )


def run_agent(name: AgentName, system: str, user: str, output: type[T]) -> T:
    """Call the agent's model and return its answer validated against `output`."""
    client = _client(name)
    config = get_settings().agent(name)
    label = LABELS[name]
    extra = {"reasoning_effort": "low"} if "gpt-oss" in config.model else {}

    for attempt in (1, 2):
        try:
            completion = client.chat.completions.parse(
                model=config.model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                response_format=output,
                max_completion_tokens=get_settings().llm_max_output_tokens,
                temperature=0.2,
                **extra,
            )
            parsed = completion.choices[0].message.parsed
            if parsed is not None:
                return parsed
            log.warning("%s agent returned no parsed output (attempt %d)", name, attempt)
        except openai.AuthenticationError as exc:
            raise AgentError(f"The {label} agent's API key was rejected. Check it in backend/.env.") from exc
        except openai.RateLimitError as exc:
            raise AgentError(f"The {label} agent hit its API rate limit. Wait a minute, then retry.") from exc
        except (openai.APITimeoutError, openai.APIConnectionError) as exc:
            raise AgentError(f"The {label} agent couldn't reach the AI provider. Retry shortly.") from exc
        except openai.LengthFinishReasonError as exc:
            raise AgentError(
                f"The {label} agent's answer was cut off. Raise LLM_MAX_OUTPUT_TOKENS or shorten the input."
            ) from exc
        except (openai.BadRequestError, ValidationError) as exc:
            # Groq answers 400 when generated JSON misses the schema; a second try often works.
            log.warning("%s agent produced an unusable answer (attempt %d): %s", name, attempt, exc)
        except openai.APIStatusError as exc:
            log.error("%s agent provider error: %s", name, exc)
            raise AgentError(f"The {label} agent's AI provider returned an error ({exc.status_code}).") from exc
    raise AgentError(f"The {label} agent couldn't produce a valid answer. Please retry.")
