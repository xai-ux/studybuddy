"""Review helpers."""


def next_interval(days, correct):
    return max(days, 1) * 2 if correct else 1


def review_dates(start, gaps=(1, 3, 7, 14)):
    from datetime import timedelta
    return [start + timedelta(days=g) for g in gaps]


def is_due(due, today):
    return due <= today
