"""
AEGIS Rate Limiter
In-memory rate limiting with sliding window. Returns HTTP 429 when exceeded.
"""
import time
from functools import wraps
from collections import defaultdict


class RateLimiter:
    def __init__(self):
        self._requests = defaultdict(list)

    def _cleanup(self, key: str, window: int):
        now = time.time()
        self._requests[key] = [t for t in self._requests[key] if now - t < window]

    def is_rate_limited(self, key: str, limit: int, window: int = 60) -> bool:
        self._cleanup(key, window)
        if len(self._requests[key]) >= limit:
            return True
        self._requests[key].append(time.time())
        return False

    def remaining(self, key: str, limit: int, window: int = 60) -> int:
        self._cleanup(key, window)
        return max(0, limit - len(self._requests[key]))

    def reset(self, key: str):
        self._requests.pop(key, None)


limiter = RateLimiter()

# Preset limits: (requests, window_seconds)
RATE_LIMITS = {
    "login": (5, 60),
    "register": (3, 300),
    "password_reset": (3, 300),
    "analysis": (20, 86400),
    "api_general": (120, 60),
    "upload": (10, 60),
    "admin": (60, 60),
}


def rate_limit(limit_name: str):
    """Decorator for rate-limiting a Flask route."""
    limit, window = RATE_LIMITS.get(limit_name, (60, 60))

    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            from flask import request, jsonify, g
            ip = request.remote_addr or "unknown"
            user_id = getattr(getattr(g, "current_user", None), "id", "")
            key = f"{limit_name}:{ip}:{user_id}"

            if limiter.is_rate_limited(key, limit, window):
                remaining = limiter.remaining(key, limit, window)
                return jsonify({
                    "error": "Rate limit exceeded. Please try again later.",
                    "retry_after": window,
                }), 429, {
                    "X-RateLimit-Limit": str(limit),
                    "X-RateLimit-Remaining": str(remaining),
                    "X-RateLimit-Reset": str(int(time.time()) + window),
                    "Retry-After": str(window),
                }

            resp = f(*args, **kwargs)
            return resp

        return decorated
    return decorator
