"""Timing helpers."""


def days_until(exam, today):
    return max((exam - today).days, 0)


def weeks_until(exam, today):
    return days_until(exam, today) // 7
