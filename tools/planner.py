"""Planner helpers."""


def share_minutes(weights, total):
    s = sum(weights.values())
    return {k: total * w // s for k, w in weights.items()} if s else {}


def priority(weightage, mastery):
    return weightage * (1 - mastery)


def rank_topics(topics):
    return sorted(topics, key=lambda t: priority(t[1], t[2]), reverse=True)


def split_days(items, days):
    return [items[i::days] for i in range(days)]


def total_weight(topics):
    return sum(t[1] for t in topics)
