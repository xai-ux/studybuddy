"""Timing helpers."""


def days_until(exam, today):
    return max((exam - today).days, 0)


def weeks_until(exam, today):
    return days_until(exam, today) // 7


def hours_available(days, per_day):
    return days * per_day


def pomodoros(minutes, length=25):
    return -(-minutes // length)


def format_minutes(minutes):
    return f"{minutes // 60}h {minutes % 60:02d}m"


def minutes_per_topic(total, topics):
    return total // topics if topics else 0
