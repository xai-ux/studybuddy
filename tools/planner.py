"""Planner helpers."""


def share_minutes(weights, total):
    s = sum(weights.values())
    return {k: total * w // s for k, w in weights.items()} if s else {}
