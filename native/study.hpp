#pragma once
#include <algorithm>
#include <vector>

inline double percentage(double got, double total) { return total ? 100 * got / total : 0; }

inline double average(const std::vector<double>& v) {
    double s = 0;
    for (double x : v) s += x;
    return v.empty() ? 0 : s / v.size();
}
