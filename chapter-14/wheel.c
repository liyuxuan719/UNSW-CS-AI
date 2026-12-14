#include <math.h>
#include <stdio.h>

int main(void) {
    const double pi = acos(-1.0);
    for (int t = 0; t < 12; t++) {
        double theta = pi * t / 6.0;
        double height = 10.0 + 8.0 * sin(theta);
        printf("%2d  %5.2f\n", t, height);
    }
    return 0;
}
