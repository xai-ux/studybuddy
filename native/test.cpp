#include <cassert>
#include "study.hpp"

int main() {
    assert(percentage(1, 4) == 25);
    assert(average({2, 4}) == 3);
    assert(best({1, 9}) == 9 && lowest({1, 9}) == 1);
    assert(median({5, 1, 3}) == 3);
    assert(pomodoros(60) == 3);
    assert(next_interval(3, true) == 6);
}
