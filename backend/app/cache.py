"""Redis helpers. Redis is an optimisation here: if it is down, requests still work."""

import json
import logging
from typing import Any

import redis

from .config import get_settings

log = logging.getLogger(__name__)
_client = redis.Redis.from_url(
    get_settings().redis_url, decode_responses=True, socket_timeout=1, socket_connect_timeout=1
)


def cache_get(key: str) -> Any | None:
    try:
        raw = _client.get(key)
    except redis.RedisError:
        log.warning("Redis unavailable, skipping cache read")
        return None
    return json.loads(raw) if raw else None


def cache_set(key: str, value: Any, ttl: int) -> None:
    try:
        _client.set(key, json.dumps(value), ex=ttl)
    except redis.RedisError:
        log.warning("Redis unavailable, skipping cache write")
