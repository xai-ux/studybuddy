"""Review helpers."""


def next_interval(days, correct):
    return max(days, 1) * 2 if correct else 1


def review_dates(start, gaps=(1, 3, 7, 14)):
    from datetime import timedelta
    return [start + timedelta(days=g) for g in gaps]


def is_due(due, today):
    return due <= today


def due_topics(schedule, today):
    return sorted(t for t, d in schedule.items() if is_due(d, today))


def overdue_days(due, today):
    return max((today - due).days, 0)
