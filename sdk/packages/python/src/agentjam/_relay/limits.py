import math
from collections import deque
from dataclasses import dataclass
from typing import TypeVar

from agentjam._errors import RateLimitedError
from agentjam._relay import schedules

Key = TypeVar("Key")

WINDOW_SECONDS = 60 * 60


@dataclass(frozen=True, kw_only=True)
class MessageLimits:
    """How many messages that aren't about a task a `MemoryRelay` lets an agent take in any hour."""

    per_pair: int = 1000
    """The most from one sender."""
    per_recipient: int = 10_000
    """The most from every sender together."""


def list_recent(sent: dict[Key, deque[float]], key: Key, now: float) -> deque[float]:
    """Returns the times of the messages `key` counts from the last hour, oldest first, dropping older ones."""
    recent = sent.setdefault(key, deque())
    while recent and recent[0] <= now - WINDOW_SECONDS:
        recent.popleft()

    return recent


def compute_wait(recent: deque[float], limit: int, now: float) -> float | None:
    """Returns how many seconds until the oldest message counting toward `limit` leaves the hour, or None while under it."""
    if len(recent) < limit:
        return None

    return recent[-limit] + WINDOW_SECONDS - now


def construct_limit_error(recipient: str, retry_after_ms: float) -> RateLimitedError:
    seconds = math.ceil(retry_after_ms / 1000)

    return RateLimitedError(
        recipient,
        f'"{recipient}" is taking no more messages from you right now; try again in {seconds} seconds',
        retry_after_ms,
    )


class MessageLimiter:
    """Counts the messages that aren't about a task each agent took in the last hour, per sender and in all."""

    def __init__(self, limits: MessageLimits) -> None:
        self._limits = limits
        # Invariant: every deque holds the times of the messages taken in the last hour, oldest first.
        self._pairs: dict[tuple[str, str], deque[float]] = {}
        self._recipients: dict[str, deque[float]] = {}

    def admit(self, sender: str, recipient: str) -> None:
        """Counts a message from `sender` to `recipient`, unless either limit refuses it.

        Raises:
            RateLimitedError: If `recipient` took its limit of messages from `sender`, or from every sender, in the
                last hour.
        """
        now = schedules.get_now().timestamp()
        pair = list_recent(self._pairs, (sender, recipient), now)
        received = list_recent(self._recipients, recipient, now)
        waits = [
            wait
            for wait in [
                compute_wait(pair, self._limits.per_pair, now),
                compute_wait(received, self._limits.per_recipient, now),
            ]
            if wait is not None
        ]
        if waits:
            raise construct_limit_error(recipient, max(waits) * 1000)

        pair.append(now)
        received.append(now)
