#pragma once
#include <algorithm>
#include <vector>

inline double percentage(double got, double total) { return total ? 100 * got / total : 0; }
