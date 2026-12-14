#include <math.h>
#include <stdio.h>

double position(double t) {
    return t * t * t;
}

double velocity(double t) {
    return 3.0 * t * t;
}

int main(void) {
    const double t = 2.0;
    const double steps[] = {
        1.0, 1e-1, 1e-2, 1e-3, 1e-4, 1e-5,
        1e-6, 1e-8, 1e-10, 1e-14, 1e-18
    };
    const size_t count = sizeof steps / sizeof steps[0];
    const double exact = velocity(t);

    puts("h forward central exact err_forward err_central");
    for (size_t i = 0; i < count; i++) {
        double h = steps[i];
        double right = position(t + h);
        double left = position(t - h);
        double forward = (right - position(t)) / h;
        double central = (right - left) / (2.0 * h);

        printf("%.0e %.15e %.15e %.15e %.15e %.15e\n",
               h, forward, central, exact,
               fabs(forward - exact), fabs(central - exact));
    }
    return 0;
}
