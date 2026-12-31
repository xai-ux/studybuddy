"""Timing helpers."""


def days_until(exam, today):
    return max((exam - today).days, 0)
