"""Assistant provider orchestration with server-side Groq to Gemini failover."""

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any
import asyncio
import http.client
import json
import logging
import time
import urllib.error
import urllib.request

from app.core.config import (
    AI_MAX_OUTPUT_TOKENS,
    AI_REQUEST_TIMEOUT_SECONDS,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    GROQ_API_KEY,
    GROQ_MODEL,
)


@dataclass(frozen=True)
class AssistantReply:
    content: str
    provider: str
    model: str
    fallback_used: bool
    created_at: datetime


class AssistantProviderError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


class ProviderCallError(Exception):
    def __init__(self, provider: str, status_code: int | None, retryable: bool) -> None:
        self.provider = provider
        self.status_code = status_code
        self.retryable = retryable
        super().__init__(f"{provider} provider request failed")


async def generate_assistant_reply(prompt: str) -> AssistantReply:
    """Use Groq first; retry with Gemini on quota/rate-limit and transient errors."""
    if not GROQ_API_KEY and not GEMINI_API_KEY:
        raise AssistantProviderError(
            503,
            "AI assistant is not configured. Add GROQ_API_KEY or GEMINI_API_KEY to the backend environment.",
        )

    if GROQ_API_KEY:
        try:
            answer = await _call_groq(prompt)
            return _reply(answer, "groq", GROQ_MODEL, False)
        except ProviderCallError as exc:
            auth_rejected = exc.status_code == 401 or (
                exc.status_code == 403 and not exc.retryable
            )
            model_or_request_rejected = exc.status_code in (400, 404)
            if not exc.retryable and not auth_rejected and not model_or_request_rejected:
                raise _safe_provider_error(exc) from exc
            logging.getLogger("milo.assistant").warning(
                "Groq request failed (http_status=%s, retryable=%s); trying Gemini fallback.",
                exc.status_code,
                exc.retryable,
            )
            if not GEMINI_API_KEY:
                if auth_rejected:
                    raise AssistantProviderError(
                        502,
                        "Groq rejected its configured credentials. Replace GROQ_API_KEY in backend/.env; Gemini fallback also requires GEMINI_API_KEY.",
                    ) from exc
                if exc.status_code == 403:
                    raise AssistantProviderError(
                        503,
                        "Groq access was blocked by an upstream network gateway (HTTP 403). Check firewall or proxy access; Gemini fallback requires GEMINI_API_KEY.",
                    ) from exc
                if model_or_request_rejected:
                    raise AssistantProviderError(
                        502,
                        f"Groq rejected the configured model or request (HTTP {exc.status_code}). Set GROQ_MODEL to an active model; Gemini fallback also requires GEMINI_API_KEY.",
                    ) from exc
                raise AssistantProviderError(
                    503,
                    "Groq is temporarily unavailable or rate-limited, and Gemini is not configured as a fallback.",
                ) from exc
            try:
                answer = await _call_gemini(prompt)
                return _reply(answer, "gemini", GEMINI_MODEL, True)
            except ProviderCallError as fallback_exc:
                raise _safe_provider_error(fallback_exc) from fallback_exc

    try:
        answer = await _call_gemini(prompt)
        return _reply(answer, "gemini", GEMINI_MODEL, False)
    except ProviderCallError as exc:
        raise _safe_provider_error(exc) from exc


def _reply(content: str, provider: str, model: str, fallback_used: bool) -> AssistantReply:
    return AssistantReply(
        content=content,
        provider=provider,
        model=model,
        fallback_used=fallback_used,
        created_at=datetime.now(timezone.utc),
    )


def _safe_provider_error(error: ProviderCallError) -> AssistantProviderError:
    provider = error.provider.title()
    if error.status_code == 401 or (error.status_code == 403 and not error.retryable):
        return AssistantProviderError(
            502, f"{provider} rejected the request credentials or permissions. Check its backend API key and account access."
        )
    if error.status_code == 429:
        return AssistantProviderError(
            503, f"{provider} is rate-limited. Please try again shortly or check its quota."
        )
    if error.retryable:
        if error.status_code == 200:
            detail = (
                f"{provider} accepted the request (HTTP 200), but the backend could not read the response body. "
                "Check proxy stability or retry the request."
            )
            return AssistantProviderError(503, detail)
        if error.status_code is not None:
            detail = f"{provider} returned HTTP {error.status_code}. Check its service status or network gateway."
        else:
            detail = f"The backend could not reach {provider}. Check outbound network or proxy access."
        return AssistantProviderError(
            503, detail
        )
    return AssistantProviderError(
        502, f"{provider} could not complete this request. Check its model and request configuration."
    )


def _is_retryable_status(status_code: int) -> bool:
    return status_code == 429 or status_code >= 500


async def _call_groq(prompt: str) -> str:
    payload: dict[str, Any] = {
        "model": GROQ_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "max_completion_tokens": AI_MAX_OUTPUT_TOKENS,
        "temperature": 0.7,
    }
    try:
        body = await _post_json(
            "https://api.groq.com/openai/v1/chat/completions",
            {"Authorization": f"Bearer {GROQ_API_KEY}"},
            payload,
            "groq",
        )
        content = body["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        raise ProviderCallError("groq", None, False) from exc
    if not isinstance(content, str) or not content.strip():
        raise ProviderCallError("groq", None, False)
    return content.strip()


async def _call_gemini(prompt: str) -> str:
    try:
        body = await _post_json(
            "https://generativelanguage.googleapis.com/v1beta/interactions",
            {"x-goog-api-key": GEMINI_API_KEY},
            {"model": GEMINI_MODEL, "input": prompt},
            "gemini",
        )
        interaction = body.get("interaction", body)
        output_text = interaction.get("output_text")
        if isinstance(output_text, str) and output_text.strip():
            return output_text.strip()
        content = "\n".join(
            item["text"]
            for step in interaction.get("steps", [])
            if step.get("type") == "model_output"
            for item in step.get("content", [])
            if item.get("type") == "text" and isinstance(item.get("text"), str)
        )
    except (ValueError, AttributeError, TypeError, KeyError) as exc:
        raise ProviderCallError("gemini", 200, False) from exc
    if not content.strip():
        raise ProviderCallError("gemini", 200, False)
    return content.strip()


async def _post_json(
    url: str, headers: dict[str, str], payload: dict[str, Any], provider: str
) -> dict[str, Any]:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )

    def send() -> dict[str, Any]:
        for attempt in range(3):
            try:
                with urllib.request.urlopen(
                    request, timeout=AI_REQUEST_TIMEOUT_SECONDS
                ) as response:
                    status_code = response.status
                    try:
                        response_body = response.read()
                    except (
                        TimeoutError,
                        urllib.error.URLError,
                        OSError,
                        http.client.HTTPException,
                    ) as exc:
                        raise ProviderCallError(provider, status_code, True) from exc
                try:
                    return json.loads(response_body.decode("utf-8"))
                except (json.JSONDecodeError, UnicodeDecodeError) as exc:
                    raise ProviderCallError(provider, status_code, False) from exc
            except urllib.error.HTTPError as exc:
                if provider == "gemini" and exc.code == 503 and attempt < 2:
                    exc.close()
                    time.sleep(0.5 * (attempt + 1))
                    continue
                # Some security gateways return an HTML/text 403 page before the
                # request reaches Groq. Do not report those as invalid API keys.
                content_type = exc.headers.get_content_type() if exc.headers else ""
                gateway_block = exc.code == 403 and content_type != "application/json"
                exc.close()
                raise ProviderCallError(
                    provider,
                    exc.code,
                    _is_retryable_status(exc.code) or gateway_block,
                ) from exc
            except (TimeoutError, urllib.error.URLError, OSError) as exc:
                if provider == "gemini" and attempt < 2:
                    time.sleep(0.5 * (attempt + 1))
                    continue
                if provider == "gemini":
                    logging.getLogger("milo.assistant").warning(
                        "Gemini connection failed (error_type=%s); exhausted retries.",
                        type(exc).__name__,
                    )
                raise ProviderCallError(provider, None, True) from exc
        raise ProviderCallError(provider, 503, True)

    return await asyncio.to_thread(send)
