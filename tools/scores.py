"""Scores helpers."""


def percentage(got, total):
    return 100 * got / total if total else 0.0


def average(values):
    return sum(values) / len(values) if values else 0.0


def grade(pct):
    return "A" if pct >= 80 else "B" if pct >= 60 else "C" if pct >= 40 else "D"


def improvement(values):
    return values[-1] - values[0] if len(values) > 1 else 0


def weak_topics(marks, limit=40):
    return sorted(t for t, m in marks.items() if m < limit)


def best_score(values):
    return max(values, default=0)


def lowest_score(values):
    return min(values, default=0)


def marks_needed(current, target):
    return max(target - current, 0)
