import json
import logging
import time
from collections import deque
from typing import Any
from urllib.parse import quote

from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.constants import RequestLoggingConstants

logger = logging.getLogger(__name__)


class RequestLoggingMiddleware:
    """Logs the input and the output of every HTTP request, without private data."""

    def __init__(self, app: ASGIApp) -> None:
        """Keep the app that answers the requests."""
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        """Log the request, let the app answer it unchanged, and log the response."""
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = time.perf_counter()
        # Quoted again, so a newline or a space in the path cannot forge a record.
        target = f"{scope['method']} {quote(scope['path'], errors='replace')}"
        received = await self.read_request(receive)
        request_body = b"".join(message.get("body", b"") for message in received)
        logger.info("Request %s body=%s", target, self.body_text(request_body))

        # What the server answers if the app fails before it sends a response.
        status = 500
        response_body: list[bytes] = []

        async def replay() -> Message:
            """Return each message already read once, and then any new ones."""
            return received.popleft() if received else await receive()

        async def send_and_keep(message: Message) -> None:
            """Send message unchanged and keep what the log needs from it."""
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
            elif message["type"] == "http.response.body":
                response_body.append(message.get("body", b""))
            await send(message)

        try:
            await self.app(scope, replay, send_and_keep)
        except Exception:
            status = 500
            response_body.clear()
            raise
        finally:
            logger.info(
                "Response %s status=%d duration_ms=%d body=%s",
                target,
                status,
                (time.perf_counter() - started) * 1000,
                self.body_text(b"".join(response_body)),
            )

    @staticmethod
    async def read_request(receive: Receive) -> deque[Message]:
        """Return the messages of the whole body, or those before a disconnect."""
        messages: deque[Message] = deque()
        while True:
            message = await receive()
            messages.append(message)
            if message["type"] != "http.request" or not message.get("more_body"):
                return messages

    @classmethod
    def body_text(cls, body: bytes) -> str:
        """Return body as one line of JSON to log, or a marker in its place."""
        if not body:
            return RequestLoggingConstants.NO_BODY
        try:
            text = json.dumps(
                cls.hide_private(json.loads(body)),
                ensure_ascii=False,
                separators=(",", ":"),
            )
        except Exception:
            # Not only invalid JSON: JSON that is nested too deeply also fails, and
            # the log must never break a request.
            return RequestLoggingConstants.NOT_JSON
        if len(text) <= RequestLoggingConstants.BODY_MAX_LENGTH:
            return text
        mark = RequestLoggingConstants.CUT_MARK
        return text[: RequestLoggingConstants.BODY_MAX_LENGTH - len(mark)] + mark

    @classmethod
    def hide_private(cls, value: Any) -> Any:
        """Return a copy of value with the private keys hidden at any depth."""
        if isinstance(value, dict):
            return {
                key: RequestLoggingConstants.HIDDEN
                if key in RequestLoggingConstants.HIDDEN_KEYS
                else cls.hide_private(item)
                for key, item in value.items()
            }
        if isinstance(value, list):
            return [cls.hide_private(item) for item in value]
        return value
