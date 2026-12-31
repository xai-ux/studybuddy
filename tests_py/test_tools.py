import unittest
from datetime import date

from tools import planner, review, scores, streaks, timing


class ToolsTest(unittest.TestCase):
    def test_timing(self):
        self.assertEqual(timing.days_until(date(2027, 1, 10), date(2027, 1, 1)), 9)
        self.assertEqual(timing.pomodoros(60), 3)

    def test_scores(self):
        self.assertEqual(scores.grade(scores.percentage(9, 10)), "A")

    def test_review(self):
        self.assertEqual(review.next_interval(3, True), 6)
        self.assertEqual(len(review.review_dates(date(2027, 1, 1))), 4)

    def test_planner(self):
        self.assertEqual(planner.share_minutes({"a": 1, "b": 3}, 100), {"a": 25, "b": 75})

    def test_streaks(self):
        self.assertEqual(streaks.longest_streak([1, 1, 0, 1]), 2)


if __name__ == "__main__":
    unittest.main()
