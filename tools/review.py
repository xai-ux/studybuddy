"""Review helpers."""


def next_interval(days, correct):
    return max(days, 1) * 2 if correct else 1
