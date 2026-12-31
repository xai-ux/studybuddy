#pragma once
#include <algorithm>
#include <vector>

inline double percentage(double got, double total) { return total ? 100 * got / total : 0; }

inline double average(const std::vector<double>& v) {
    double s = 0;
    for (double x : v) s += x;
    return v.empty() ? 0 : s / v.size();
}

inline double best(const std::vector<double>& v) { return v.empty() ? 0 : *std::max_element(v.begin(), v.end()); }

inline double lowest(const std::vector<double>& v) { return v.empty() ? 0 : *std::min_element(v.begin(), v.end()); }

inline double median(std::vector<double> v) {
    if (v.empty()) return 0;
    std::sort(v.begin(), v.end());
    const auto n = v.size();
    return (v[n / 2] + v[(n - 1) / 2]) / 2;
}

inline int pomodoros(int minutes, int length = 25) { return (minutes + length - 1) / length; }

inline int next_interval(int days, bool correct) { return correct ? std::max(days, 1) * 2 : 1; }
