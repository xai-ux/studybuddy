"""Streaks helpers."""


def longest_streak(flags):
    best = run = 0
    for f in flags:
        run = run + 1 if f else 0
        best = max(best, run)
    return best


def current_streak(flags):
    run = 0
    for f in reversed(flags):
        if not f:
            break
        run += 1
    return run


def consistency(flags):
    return sum(map(bool, flags)) / len(flags) if flags else 0.0


def missed_days(flags):
    return sum(not f for f in flags)
