"""Scores helpers."""


def percentage(got, total):
    return 100 * got / total if total else 0.0


def average(values):
    return sum(values) / len(values) if values else 0.0


def grade(pct):
    return "A" if pct >= 80 else "B" if pct >= 60 else "C" if pct >= 40 else "D"
