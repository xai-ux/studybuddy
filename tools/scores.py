"""Scores helpers."""


def percentage(got, total):
    return 100 * got / total if total else 0.0
