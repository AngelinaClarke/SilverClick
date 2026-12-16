"""Small thread-safe sliding-window rate limiter (in-process, no dependencies).

Process-local: with several gunicorn workers or instances each one keeps its own
counters. Use a shared limiter (Redis) or reverse-proxy limits before scaling out.
"""
import os
import threading
import time
from collections import defaultdict, deque


class RateLimiter:
    def __init__(self):
        self._hits = defaultdict(deque)
        self._lock = threading.Lock()
        self._last_prune = time.monotonic()

    def check(self, key, limit, window=60.0, now=None):
        """Record a hit. Returns (allowed, retry_after_seconds)."""
        now = time.monotonic() if now is None else now
        with self._lock:
            q = self._hits[key]
            while q and q[0] <= now - window:
                q.popleft()
            if len(q) >= limit:
                return False, max(1, int(q[0] + window - now) + 1)
            q.append(now)
            if now - self._last_prune > 300:   # drop idle keys now and then
                self._last_prune = now
                for k in [k for k, v in self._hits.items() if not v or v[-1] <= now - window]:
                    self._hits.pop(k, None)
            return True, 0

    def reset(self):
        with self._lock:
            self._hits.clear()


def enabled():
    return os.environ.get("RATELIMIT_ENABLED", "1") != "0"


def limit_for(name, default):
    """Per-minute limit for a route group, overridable via RATELIMIT_<NAME>."""
    try:
        return max(1, int(os.environ.get("RATELIMIT_" + name.upper(), default)))
    except ValueError:
        return default
